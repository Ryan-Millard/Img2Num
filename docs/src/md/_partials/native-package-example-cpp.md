{/* C++ only and temporary: a program that links against the current release package. */}
{/* docs/docs/cpp/installation.md passes it to native-installation.md. Remove all three pieces when #851 is fixed. */}

Until then, this smaller program builds against the current C++ package. It only calls `labels_to_svg`, which runs on the CPU:

```cpp title="main.cpp"
#include <cstdint>
#include <img2num.h>
#include <iostream>
#include <string>

int main() {
    // A 2x2 red image in RGBA. All four pixels belong to region 0.
    const std::uint8_t pixels[] = {255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255, 255, 0, 0, 255};
    const std::int32_t labels[] = {0, 0, 0, 0};

    // Arguments: pixels, labels, width, height, minimum area, minimum thickness.
    const std::string svg = img2num::labels_to_svg(pixels, labels, 2, 2, 1, 0);

    std::cout << svg << '\n';
    return 0;
}
```

Build it with the `CMakeLists.txt` above. It prints a small SVG.
