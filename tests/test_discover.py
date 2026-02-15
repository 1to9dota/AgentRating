import pytest
from scripts.discover import parse_awesome_list, PluginEntry


SAMPLE_MD = """
## Browser Automation

- [anthropics/mcp-browser](https://github.com/anthropics/mcp-browser) 📇 ☁️ - Automate browser interactions in the cloud
- [nicholasoxford/mcp-fetch](https://github.com/nicholasoxford/mcp-fetch) 🐍 🏠 - Lightweight HTTP fetch server

## Databases

- [benborla/mcp-postgres](https://github.com/benborla/mcp-postgres) 📇 🏠 - Read-only PostgreSQL access
"""


def test_parse_awesome_list_extracts_entries():
    entries = parse_awesome_list(SAMPLE_MD)
    assert len(entries) == 3


def test_parse_awesome_list_extracts_owner_repo():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].owner == "anthropics"
    assert entries[0].repo == "mcp-browser"


def test_parse_awesome_list_extracts_description():
    entries = parse_awesome_list(SAMPLE_MD)
    assert "Automate browser" in entries[0].description


def test_parse_awesome_list_extracts_category():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].category == "Browser Automation"
    assert entries[2].category == "Databases"


def test_plugin_entry_github_url():
    entries = parse_awesome_list(SAMPLE_MD)
    assert entries[0].github_url == "https://github.com/anthropics/mcp-browser"
