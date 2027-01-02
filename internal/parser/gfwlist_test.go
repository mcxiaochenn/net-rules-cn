package parser

import (
	"encoding/base64"
	"reflect"
	"testing"

	"net-rules-cn/internal/types"
)

func TestGFWListFiltersNonDomainEntries(t *testing.T) {
	raw := `[AutoProxy 0.2.9]
! comment line
||github.com
|http://example.org/path
|https://blocked.test/sub
.google.com
||goog
@@||whitelist.example.com
/^https?:\/\/[^\/]+regex\.example\.com/
||bad domain.com
`
	encoded := base64.StdEncoding.EncodeToString([]byte(raw))
	entries, err := (&GFWListParser{}).Parse([]byte(encoded))
	if err != nil {
		t.Fatal(err)
	}

	want := []types.Entry{
		{Type: "DOMAIN-SUFFIX", Payload: "github.com"},
		{Type: "DOMAIN-SUFFIX", Payload: "google.com"},
		{Type: "DOMAIN-SUFFIX", Payload: "goog"},
	}
	if !reflect.DeepEqual(entries, want) {
		t.Fatalf("GFWList 解析结果不符:\ngot:  %v\nwant: %v", entries, want)
	}
}
