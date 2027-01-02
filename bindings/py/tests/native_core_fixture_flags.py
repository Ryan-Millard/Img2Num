"""Compiler flags for native_core_fixture.cpp, shared by test_gil.py and lint_cpp.py.

Both load this file by path with runpy: neither can import the other's modules.
"""

from pathlib import Path
import sysconfig

ROOT = Path(__file__).resolve().parents[3]
FLAGS = [
    "-std=c++17",
    f"-I{ROOT / 'core' / 'include'}",
    f"-I{sysconfig.get_path('include')}",
]
