package inbox_test

import (
	"fmt"
	"sync"
	"testing"

	"example.com/inbox"
)

func created(id int) inbox.Result  { return inbox.Result{Status: inbox.StatusCreated, ID: id} }
func replayed(id int) inbox.Result { return inbox.Result{Status: inbox.StatusReplayed, ID: id} }

var (
	conflict   = inbox.Result{Status: inbox.StatusConflict}
	badRequest = inbox.Result{Status: inbox.StatusBadRequest}
)

// race runs f in n goroutines released at the same moment and returns their
// results by index. Each goroutine writes only its own slot.
func race(n int, f func(i int) inbox.Result) []inbox.Result {
	results := make([]inbox.Result, n)
	start := make(chan struct{})
	var wg sync.WaitGroup
	for i := range n {
		wg.Add(1)
		go func() {
			defer wg.Done()
			<-start
			results[i] = f(i)
		}()
	}
	close(start)
	wg.Wait()
	return results
}

func TestSubmitSequence(t *testing.T) {
	var s inbox.Store
	steps := []struct {
		name                string
		key, project, topic string
		want                inbox.Result
	}{
		{"create", "k1", "alpha", "pricing", created(1)},
		{"replay", "k1", "alpha", "pricing", replayed(1)},
		{"conflict", "k1", "alpha", "support", conflict},
		{"new key", "k2", "alpha", "support", created(2)},
		{"same key, other project", "k1", "beta", "support", created(3)},
		{"original still replays", "k1", "alpha", "pricing", replayed(1)},
	}
	for _, st := range steps {
		if got := s.Submit(st.key, st.project, st.topic); got != st.want {
			t.Fatalf("%s: Submit(%q, %q, %q) = %+v, want %+v",
				st.name, st.key, st.project, st.topic, got, st.want)
		}
	}
}

func TestSubmitRejectsInvalid(t *testing.T) {
	var s inbox.Store
	for _, bad := range []string{"", " ", "\t\n", "\xff"} {
		for _, a := range [][3]string{{bad, "p", "t"}, {"k", bad, "t"}, {"k", "p", bad}} {
			if got := s.Submit(a[0], a[1], a[2]); got != badRequest {
				t.Errorf("Submit(%q, %q, %q) = %+v, want %+v", a[0], a[1], a[2], got, badRequest)
			}
		}
	}
	// Rejected requests must neither claim a scope nor consume an ID.
	if got := s.Submit("k", "p", "t"); got != created(1) {
		t.Errorf("first valid Submit = %+v, want %+v", got, created(1))
	}
}

// Half the goroutines send one topic, half another, all for the same scope.
// Exactly one creates; its peers replay; the other half conflict.
func TestSubmitRaceSameScope(t *testing.T) {
	const n = 64
	var s inbox.Store
	topics := [...]string{"pricing", "support"}
	res := race(n, func(i int) inbox.Result { return s.Submit("k", "p", topics[i%2]) })

	winner := -1
	for i, r := range res {
		if r.Status != inbox.StatusCreated {
			continue
		}
		if winner >= 0 {
			t.Fatalf("goroutines %d and %d both created the lead", winner, i)
		}
		winner = i
	}
	if winner < 0 {
		t.Fatal("no goroutine created the lead")
	}
	if res[winner] != created(1) {
		t.Fatalf("winner got %+v, want %+v", res[winner], created(1))
	}
	for i, r := range res {
		want := conflict
		if i%2 == winner%2 {
			want = replayed(1)
		}
		if i != winner && r != want {
			t.Errorf("goroutine %d (topic %q) = %+v, want %+v", i, topics[i%2], r, want)
		}
	}
}

// Keys repeat across projects, so this also checks that scopes are
// (project, key) rather than key alone.
func TestSubmitRaceIsolation(t *testing.T) {
	const projects, keys = 4, 16
	var s inbox.Store
	scopeOf := func(i int) (key, project string) {
		return fmt.Sprintf("k%d", i%keys), fmt.Sprintf("p%d", i/keys)
	}
	res := race(projects*keys, func(i int) inbox.Result {
		k, p := scopeOf(i)
		return s.Submit(k, p, "topic")
	})

	seen := make(map[int]bool, len(res))
	for i, r := range res {
		if r.Status != inbox.StatusCreated || r.ID < 1 || r.ID > len(res) || seen[r.ID] {
			t.Fatalf("goroutine %d = %+v, want a unique creation with ID in 1..%d", i, r, len(res))
		}
		seen[r.ID] = true
	}
	for i, r := range res {
		k, p := scopeOf(i)
		if got := s.Submit(k, p, "topic"); got != replayed(r.ID) {
			t.Errorf("replay %s/%s = %+v, want %+v", p, k, got, replayed(r.ID))
		}
	}
}

func ExampleStore_Submit() {
	var store inbox.Store
	fmt.Println(store.Submit("req-1", "site", "hiring"))
	fmt.Println(store.Submit("req-1", "site", "hiring"))
	fmt.Println(store.Submit("req-1", "site", "other"))
	fmt.Println(store.Submit("", "site", "hiring"))
	// Output:
	// {201 1}
	// {200 1}
	// {409 0}
	// {400 0}
}
