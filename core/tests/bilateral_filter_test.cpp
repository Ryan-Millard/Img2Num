#include "internal/bilateral_filter_cpu.h"

#include <catch2/catch_test_macros.hpp>
#include <catch2/generators/catch_generators.hpp>
#include <cstdint>

TEST_CASE("CPU bilateral filter smooths colors and preserves alpha", "[core][bilateral_filter]") {
    const uint8_t color_space = GENERATE(1, 0); // RGB, CIELAB
    CAPTURE(color_space);
    constexpr uint8_t gray {100};
    constexpr uint8_t left_alpha {20};
    constexpr uint8_t right_alpha {190};
    uint8_t rgba[] {0, 0, 0, left_alpha, gray, gray, gray, right_alpha};

    // Bypass GPU dispatch so RGB mode always exercises the CPU path with an empty CIELAB buffer.
    bilateral_filter_cpu(rgba, 2, 1, 1.0, 100.0, color_space);

    for (int channel {0}; channel < 3; ++channel) {
        CHECK(rgba[channel] > 0);
        CHECK(rgba[channel] < rgba[channel + 4]);
        CHECK(rgba[channel + 4] < gray);
    }
    CHECK(rgba[3] == left_alpha);
    CHECK(rgba[7] == right_alpha);
}
