from core.access import build_access_connection_string


def test_builds_read_only_access_connection_string():
    value = build_access_connection_string(r"C:\Games\TEW9\TEW9Save.mdb")

    assert "DRIVER={Microsoft Access Driver (*.mdb, *.accdb)};" in value
    assert r"DBQ={C:\Games\TEW9\TEW9Save.mdb};" in value
    assert "PWD={20YearsOfTEW};" in value
    assert "ReadOnly=True;" in value
    assert "Exclusive=0;" in value
    assert "Pooling=False;" in value


def test_braces_and_semicolons_in_path_are_escaped():
    value = build_access_connection_string(r"C:\Save;Archive\TEW}9.mdb")

    assert r"DBQ={C:\Save;Archive\TEW}}9.mdb};" in value


def test_rejects_empty_path():
    import pytest

    with pytest.raises(ValueError, match="database path is required"):
        build_access_connection_string("")
