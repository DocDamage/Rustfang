// Test-only fake Steam flat API. Not Steamworks, never ship as a runtime.
#include <stdint.h>
#include <stdbool.h>
#include <string.h>
#include <stdio.h>
#include <stdlib.h>
typedef uint64_t U64;
#pragma pack(push, 1)
typedef struct { int mode; float x, y; bool active; } Analog;
typedef struct { bool state, active; } Digital;
typedef struct { float qx,qy,qz,qw,ax,ay,az,gx,gy,gz; } Motion;
#pragma pack(pop)
static int connected=1, rb=0, context=0;
static float rt=0, steer=0;
static int last_rumble=0, activated=0;
static void refresh(void) {
    const char *path=getenv("RF_TEST_INPUT");
    if (!path) return;
    FILE *f=fopen(path,"r");
    if (f) {
        int c, r; float t,s;
        if (fscanf(f,"%d %f %d %f",&c,&t,&r,&s)==4) {
            connected=c; rt=t; rb=r; steer=s;
        }
        fclose(f);
    }
}
void rf_test_state(int c,float t,int r,float s){connected=c;rt=t;rb=r;steer=s;}
int rf_test_context(void){return context;}
int rf_test_rumble(void){return last_rumble;}
int rf_test_activated(void){return activated;}
int SteamAPI_InitFlat(void *err){return 0;}
void SteamAPI_Shutdown(void){}
void SteamAPI_RunCallbacks(void){}
void *SteamAPI_SteamInput_v006(void){return (void*)1;}
bool SteamAPI_ISteamInput_Init(void *i,bool explicit){return explicit;}
bool SteamAPI_ISteamInput_Shutdown(void *i){return true;}
void SteamAPI_ISteamInput_RunFrame(void *i,bool reserved){refresh();}
int SteamAPI_ISteamInput_GetConnectedControllers(void *i,U64 *out){if(connected)out[0]=12345;return connected;}
bool SteamAPI_ISteamInput_SetInputActionManifestFilePath(void *i,const char* p){
    FILE *f=fopen(p,"r"); if(!f) return false;
    char buf[64]={0}; fgets(buf,sizeof(buf),f); fclose(f); return strstr(buf,"Action Manifest")!=0;
}
U64 SteamAPI_ISteamInput_GetActionSetHandle(void *i,const char *n){
    return !strcmp(n,"Drive")?1:!strcmp(n,"Robot")?2:!strcmp(n,"Menu")?3:0;
}
U64 SteamAPI_ISteamInput_GetAnalogActionHandle(void *i,const char *n){
    const char *s=strchr(n,'_'); if(!s) return 0;
    return !strcmp(s,"_Move")?1:!strcmp(s,"_Look")?2:!strcmp(s,"_LT")?3:!strcmp(s,"_RT")?4:0;
}
U64 SteamAPI_ISteamInput_GetDigitalActionHandle(void *i,const char *n){
    return strstr(n,"_RB")?5:7;
}
void SteamAPI_ISteamInput_ActivateActionSet(void *i,U64 h,U64 action){context=(int)action;activated++;}
Analog SteamAPI_ISteamInput_GetAnalogActionData(void *i,U64 h,U64 action){
    Analog a={0,0,0,true}; if(action==1)a.x=steer;if(action==4)a.x=rt; return a;
}
Digital SteamAPI_ISteamInput_GetDigitalActionData(void *i,U64 h,U64 action){Digital d={action==5 && rb,true}; return d;}
Motion SteamAPI_ISteamInput_GetMotionData(void *i,U64 h){Motion m={0};m.gy=16383.5;return m;}
int SteamAPI_ISteamInput_GetInputTypeForHandle(void *i,U64 h){return 13;}
void SteamAPI_ISteamInput_TriggerVibration(void *i,U64 h,uint16_t l,uint16_t r){last_rumble=l+r;}
void SteamAPI_ISteamInput_TriggerVibrationExtended(void *i,U64 h,uint16_t l,uint16_t r,uint16_t lt,uint16_t rt){last_rumble=l+r+lt+rt;}
void SteamAPI_ISteamInput_SetLEDColor(void *i,U64 h,uint8_t r,uint8_t g,uint8_t b,unsigned flags){}
