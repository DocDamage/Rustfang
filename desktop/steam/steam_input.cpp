// Thin ABI-stable bridge; Steamworks SDK headers/libraries are supplied by the developer.
#include <steam/steam_api.h>
#include <algorithm>
#include <array>
#include <cstdint>
#include <string>
#include <unordered_map>
#ifdef _WIN32
#define RF_EXPORT extern "C" __declspec(dllexport)
#else
#define RF_EXPORT extern "C" __attribute__((visibility("default")))
#endif
namespace {
const std::array<const char*, 3> sets{"Drive", "Robot", "Menu"};
const std::array<const char*, 16> buttons{"Bottom", "Right", "Left", "Top", "LB", "RB", "View", "Menu",
  "L3", "R3", "Up", "Down", "DLeft", "DRight", "Paddle1", "Paddle2"};
struct Set {
  InputActionSetHandle_t set = 0;
  std::array<InputAnalogActionHandle_t, 4> analog{};
  std::array<InputDigitalActionHandle_t, 16> digital{};
};
std::array<Set, 3> actions{};
std::unordered_map<InputHandle_t, int> current;
bool ready = false;
}
RF_EXPORT int rf_init() {
  if (!SteamAPI_Init()) return 0;
  if (!SteamInput()->Init(true)) { SteamAPI_Shutdown(); return 0; }
  ready = true;
  return 1;
}
RF_EXPORT int rf_manifest(const char* path) {
  return ready && SteamInput()->SetInputActionManifestFilePath(path);
}
RF_EXPORT int rf_scan(std::uint64_t* handles) {
  if (!ready) return 0;
  SteamAPI_RunCallbacks();
  SteamInput()->RunFrame(true);
  for (int i = 0; i < 3; ++i) {
    auto& a = actions[i];
    if (a.set && std::all_of(a.analog.begin(), a.analog.end(), [](auto h){ return h != 0; })
        && std::all_of(a.digital.begin(), a.digital.end(), [](auto h){ return h != 0; })) continue;
    std::string prefix = std::string(sets[i]) + "_";
    a.set = SteamInput()->GetActionSetHandle(sets[i]);
    const std::array<const char*, 4> analog{"Move", "Look", "LT", "RT"};
    for (int j = 0; j < 4; ++j) a.analog[j] = SteamInput()->GetAnalogActionHandle((prefix+analog[j]).c_str());
    for (int j = 0; j < 16; ++j) a.digital[j] = SteamInput()->GetDigitalActionHandle((prefix+buttons[j]).c_str());
  }
  InputHandle_t connected[STEAM_INPUT_MAX_COUNT]{};
  int count = SteamInput()->GetConnectedControllers(connected);
  for (int i = 0; i < count; ++i) handles[i] = connected[i];
  for (auto it = current.begin(); it != current.end();) {
    if (std::find(connected, connected + count, it->first) == connected + count) it = current.erase(it);
    else ++it;
  }
  return count;
}
RF_EXPORT int rf_read(std::uint64_t handle, int context, float* axes, float* values, float* gyro) {
  if (!ready || context < 0 || context > 2 || !actions[context].set) return 0;
  auto& a = actions[context];
  if (std::any_of(a.analog.begin(), a.analog.end(), [](auto h){ return h == 0; })
      || std::any_of(a.digital.begin(), a.digital.end(), [](auto h){ return h == 0; })) return 0;
  if (!current.count(handle) || current[handle] != context) {
    SteamInput()->ActivateActionSet(handle, a.set);
    current[handle] = context;
  }
  auto move = SteamInput()->GetAnalogActionData(handle, a.analog[0]);
  auto look = SteamInput()->GetAnalogActionData(handle, a.analog[1]);
  axes[0] = move.bActive ? move.x : 0; axes[1] = move.bActive ? -move.y : 0;
  axes[2] = look.bActive ? look.x : 0; axes[3] = look.bActive ? -look.y : 0;
  const std::array<int, 16> positions{0,1,2,3,4,5,8,9,10,11,12,13,14,15,17,18};
  std::fill(values, values + 23, 0.f);
  for (int j=0; j<16; ++j) {
    auto d = SteamInput()->GetDigitalActionData(handle, a.digital[j]);
    values[positions[j]] = d.bActive && d.bState ? 1.f : 0.f;
  }
  for (int j=0; j<2; ++j) {
    auto d = SteamInput()->GetAnalogActionData(handle, a.analog[j+2]);
    values[j+6] = d.bActive ? std::clamp(d.x, 0.f, 1.f) : 0.f;
  }
  auto motion = SteamInput()->GetMotionData(handle);
  // Steam reports signed 16-bit scaled angular velocity spanning ±2000 deg/s.
  constexpr float rad = 2000.f * 0.01745329252f / 32767.f;
  gyro[0] = motion.rotVelX * rad; gyro[1] = motion.rotVelY * rad; gyro[2] = motion.rotVelZ * rad;
  return 1;
}
RF_EXPORT int rf_type(std::uint64_t handle) { return int(SteamInput()->GetInputTypeForHandle(handle)); }
RF_EXPORT void rf_rumble(std::uint64_t h, std::uint16_t l, std::uint16_t r, std::uint16_t lt, std::uint16_t rt) {
  SteamInput()->TriggerVibrationExtended(h,l,r,lt,rt);
}
RF_EXPORT void rf_led(std::uint64_t h, std::uint8_t r, std::uint8_t g, std::uint8_t b) {
  SteamInput()->SetLEDColor(h,r,g,b,0);
}
RF_EXPORT void rf_close() {
  if (!ready) return;
  for (auto& [handle, context] : current) SteamInput()->TriggerVibrationExtended(handle,0,0,0,0);
  SteamInput()->Shutdown();
  SteamAPI_Shutdown();
  current.clear();
  ready=false;
}
