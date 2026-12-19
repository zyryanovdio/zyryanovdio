// Package inbox is an in-memory, concurrency-safe model of an idempotent
// lead-submission contract.
//
// A submission is scoped by (project, key). The first valid submission for a
// scope creates a lead. Repeating it with the same topic replays the original
// result; repeating it with a different topic is a conflict. Status values
// mirror the HTTP codes a transport layer would return.
package inbox

import (
	"strings"
	"sync"
	"unicode/utf8"
)

// Status codes returned by Submit.
const (
	StatusReplayed   = 200 // scope seen before with the same topic; original ID returned
	StatusCreated    = 201 // new lead stored
	StatusBadRequest = 400 // empty, whitespace-only or non-UTF-8 field
	StatusConflict   = 409 // scope already used with a different topic
)

// Result is the outcome of Submit. ID is 0 unless Status is StatusCreated
// or StatusReplayed.
type Result struct {
	Status int
	ID     int
}

// Store holds leads in memory. The zero value is ready to use.
// A Store must not be copied after first use.
type Store struct {
	mu    sync.Mutex
	last  int
	leads map[scope]lead
}

type scope struct{ project, key string }

type lead struct {
	id    int
	topic string
}

// Submit records a lead for (project, key) at most once. It is safe for
// concurrent use. IDs start at 1 and are allocated only on creation, so
// rejected and repeated submissions never leave gaps.
func (s *Store) Submit(key, project, topic string) Result {
	if !valid(key) || !valid(project) || !valid(topic) {
		return Result{Status: StatusBadRequest}
	}

	s.mu.Lock()
	defer s.mu.Unlock()

	sc := scope{project: project, key: key}
	if l, ok := s.leads[sc]; ok {
		if l.topic != topic {
			return Result{Status: StatusConflict}
		}
		return Result{Status: StatusReplayed, ID: l.id}
	}
	if s.leads == nil {
		s.leads = make(map[scope]lead)
	}
	s.last++
	s.leads[sc] = lead{id: s.last, topic: topic}
	return Result{Status: StatusCreated, ID: s.last}
}

// valid rejects empty, whitespace-only and non-UTF-8 strings. Accepted values
// are compared byte for byte; no trimming or normalisation is applied.
func valid(s string) bool {
	return utf8.ValidString(s) && strings.TrimSpace(s) != ""
}
