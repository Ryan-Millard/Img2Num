"""Tests for the command-line tool in ``img2num/cli.py``.

``image_to_svg`` is replaced with a fake that records the image it receives, so
no C++ code runs.
"""

import numpy as np
import pytest

pytest.importorskip("PIL", reason="the CLI needs the 'cli' extra")

from PIL import Image  # noqa: E402

import img2num.cli as cli  # noqa: E402

EXIF_ORIENTATION = 0x0112

# How an upright photo is stored for each EXIF orientation value.
STORED_AS = {
    1: None,
    2: Image.Transpose.FLIP_LEFT_RIGHT,
    3: Image.Transpose.ROTATE_180,
    4: Image.Transpose.FLIP_TOP_BOTTOM,
    5: Image.Transpose.TRANSPOSE,
    6: Image.Transpose.ROTATE_90,
    7: Image.Transpose.TRANSVERSE,
    8: Image.Transpose.ROTATE_270,
}


@pytest.fixture
def converted(monkeypatch):
    """The images passed to ``image_to_svg``."""
    images = []

    def fake_image_to_svg(image, *, config):
        images.append(image)
        return "<svg/>"

    monkeypatch.setattr(cli.img2num, "image_to_svg", fake_image_to_svg)
    return images


@pytest.mark.parametrize("orientation", STORED_AS)
def test_convert_applies_exif_orientation(tmp_path, converted, orientation):
    # Every pixel is different, so any wrong turn or flip shows up.
    pixels = np.arange(3 * 5 * 3, dtype=np.uint8).reshape(5, 3, 3)
    photo = Image.fromarray(pixels)
    if STORED_AS[orientation] is not None:
        photo = photo.transpose(STORED_AS[orientation])
    exif = Image.Exif()
    exif[EXIF_ORIENTATION] = orientation
    path = tmp_path / "photo.png"  # lossless, so pixels can be compared exactly
    photo.save(path, exif=exif)

    assert cli.convert(path, cfg=None) == "<svg/>"

    assert converted[0].shape == (5, 3, 4)
    np.testing.assert_array_equal(converted[0][:, :, :3], pixels)


def test_convert_keeps_images_without_exif(tmp_path, converted):
    pixels = np.arange(3 * 5 * 4, dtype=np.uint8).reshape(5, 3, 4)
    path = tmp_path / "image.png"
    Image.fromarray(pixels).save(path)

    cli.convert(path, cfg=None)

    np.testing.assert_array_equal(converted[0], pixels)
