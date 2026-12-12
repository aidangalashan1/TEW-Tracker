"""Shared Microsoft Access connection configuration.

Keep connection-string construction in one place so connection tests,
database validation, and lazy datastore reads use identical settings.
"""

_MDB_PASSWORD = "20YearsOfTEW"
_ACCESS_DRIVER = "Microsoft Access Driver (*.mdb, *.accdb)"


def _odbc_braced_value(value: str) -> str:
    """Encode an ODBC value so semicolons and closing braces stay literal."""
    return "{" + str(value).replace("}", "}}") + "}"


def build_access_connection_string(path: str) -> str:
    """Build the read-only connection string used for TEW Access saves."""
    if not path:
        raise ValueError("A database path is required")

    return (
        f"DRIVER={{{_ACCESS_DRIVER}}};"
        f"DBQ={_odbc_braced_value(path)};"
        f"PWD={_odbc_braced_value(_MDB_PASSWORD)};"
        "ReadOnly=True;"
        "Exclusive=0;"
        "Pooling=False;"
    )
