package writer

import (
	"os"
	"path/filepath"
	"reflect"
	"testing"

	"net-rules-cn/internal/types"
	"gopkg.in/yaml.v3"
)

func TestWriteDomainSuffixUsesPlusDotQuoted(t *testing.T) {
	dir := t.TempDir()
	w := New(dir)
	entries := []types.Entry{
		{Type: "DOMAIN", Payload: "api.github.com"},
		{Type: "DOMAIN-SUFFIX", Payload: "github.com"},
		{Type: "DOMAIN-SUFFIX", Payload: "123"},
		{Type: "DOMAIN-SUFFIX", Payload: "inf"},
		{Type: "DOMAIN-SUFFIX", Payload: "nan"},
		{Type: "DOMAIN-SUFFIX", Payload: "no"},
		{Type: "DOMAIN-KEYWORD", Payload: "ignored"},
	}

	if err := w.Write("domain.yaml", "", "domain", entries); err != nil {
		t.Fatal(err)
	}

	raw, err := os.ReadFile(filepath.Join(dir, "domain.yaml"))
	if err != nil {
		t.Fatal(err)
	}

	wantRaw := "payload:\n" +
		"  - api.github.com\n" +
		"  - '+.github.com'\n" +
		"  - '+.123'\n" +
		"  - '+.inf'\n" +
		"  - '+.nan'\n" +
		"  - '+.no'\n"
	if string(raw) != wantRaw {
		t.Fatalf("YAML 输出不符:\ngot:\n%s\nwant:\n%s", raw, wantRaw)
	}

	// 验证经 YAML 解析后全部条目都是字符串标量，无 float/bool/map 歧义
	var parsed struct {
		Payload []yaml.Node `yaml:"payload"`
	}
	if err := yaml.Unmarshal(raw, &parsed); err != nil {
		t.Fatalf("YAML 解析失败: %v", err)
	}

	var gotValues []string
	for _, node := range parsed.Payload {
		if node.Kind != yaml.ScalarNode || node.Tag != "!!str" {
			t.Fatalf("期望 !!str 标量，实际 kind=%v tag=%s value=%q", node.Kind, node.Tag, node.Value)
		}
		gotValues = append(gotValues, node.Value)
	}
	wantValues := []string{
		"api.github.com",
		"+.github.com",
		"+.123",
		"+.inf",
		"+.nan",
		"+.no",
	}
	if !reflect.DeepEqual(gotValues, wantValues) {
		t.Fatalf("解析结果不符: got=%v want=%v", gotValues, wantValues)
	}
}
