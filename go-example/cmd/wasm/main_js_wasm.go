package main

import (
	"syscall/js"

	"example.com/inbox"
)

func main() {
	var store inbox.Store
	js.Global().Set("submitLead", js.FuncOf(func(_ js.Value, args []js.Value) any {
		if len(args) != 3 || args[0].Type() != js.TypeString ||
			args[1].Type() != js.TypeString || args[2].Type() != js.TypeString {
			return map[string]any{"status": inbox.StatusBadRequest}
		}
		result := store.Submit(args[0].String(), args[1].String(), args[2].String())
		out := map[string]any{"status": result.Status}
		if result.ID != 0 {
			out["id"] = result.ID
		}
		return out
	}))
	select {}
}
