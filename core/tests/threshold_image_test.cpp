// Thank you @thilakshan2003 for these tests!
// See http://github.com/Ryan-Millard/Img2Num/pull/811 for more info.
#include "img2num.h"

#include <catch2/catch_test_macros.hpp>
#include <cstddef>
#include <cstdint>
#include <set>
#include <vector>

namespace {
// 256-pixel RGBA ramp: every value 0..255 in R, G and B, alpha 255.
std::vector<uint8_t> make_ramp() {
    std::vector<uint8_t> img;
    img.reserve(256 * 4);
    for (int v {0}; v < 256; ++v) {
        const auto c {static_cast<uint8_t>(v)};
        img.insert(img.end(), {c, c, c, 255});
    }
    return img;
}
} // namespace

TEST_CASE("threshold_image produces exactly num_thresholds levels", "[core][threshold_image]") {
    for (int n {1}; n <= 256; ++n) {
        CAPTURE(n); // Adds "n := <value>" to the report of any check that fails below.

        std::vector<uint8_t> once = make_ramp();
        img2num::threshold_image(once.data(), 256, 1, n);

        std::set<uint8_t> levels;
        bool channels_equal {true};
        bool alpha_unchanged {true};
        for (std::size_t i {0}; i < once.size(); i += 4) {
            levels.insert(once[i]);
            channels_equal = channels_equal && once[i] == once[i + 1] && once[i] == once[i + 2];
            alpha_unchanged = alpha_unchanged && once[i + 3] == 255;
        }

        CHECK(levels.size() == static_cast<std::size_t>(n));
        CHECK(channels_equal);
        CHECK(alpha_unchanged);

        // Each representative lies in its own bucket, so a second pass must change nothing.
        std::vector<uint8_t> twice = once;
        img2num::threshold_image(twice.data(), 256, 1, n);
        const bool idempotent {once == twice};
        CHECK(idempotent);
    }
}

TEST_CASE("threshold_image clamps num_thresholds above 256", "[core][threshold_image]") {
    std::vector<uint8_t> img = make_ramp();

    img2num::threshold_image(img.data(), 256, 1, 1000);

    // 256 levels over 256 possible values leaves every pixel as it was.
    const bool unchanged {img == make_ramp()};
    CHECK(unchanged);
}

TEST_CASE("threshold_image ignores a non-positive num_thresholds", "[core][threshold_image]") {
    std::vector<uint8_t> img = make_ramp();

    img2num::threshold_image(img.data(), 256, 1, 0);

    const bool unchanged {img == make_ramp()};
    CHECK(unchanged);
}
