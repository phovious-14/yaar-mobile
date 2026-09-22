export default {
    "expo": {
        "name": "Yaar",
        "slug": "mobile",
        "version": "1.2.7",
        "orientation": "portrait",
        "icon": "./assets/images/yaar-logo-mark.png",
        "scheme": "yaar",
        "userInterfaceStyle": "light",
        "newArchEnabled": true,
        "jsEngine": "hermes",
        "runtimeVersion": {
            "policy": "appVersion"
        },
        "updates": {
            "url": "https://u.expo.dev/a4db7c9f-ecc9-4e18-a366-3e31e9e6267d"
        },
        "ios": {
            "supportsTablet": true,
            "buildNumber": "19",
            "bundleIdentifier": "com.yaar.mobile",
            "associatedDomains": [
                "applinks:yaar.buzz",
                "applinks:www.yaar.buzz"
            ]
        },
        "android": {
            "versionCode": 27,
            "enableProguardInReleaseBuilds": true,
            "adaptiveIcon": {
                "backgroundColor": "#090B13",
                "foregroundImage": "./assets/images/yaar-logo-mark.png",
                "monochromeImage": "./assets/images/logo-monochrome.png"
            },
            "edgeToEdgeEnabled": true,
            "googleServicesFile": process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
            "predictiveBackGestureEnabled": false,
            "package": "com.yaar.mobile",
            "intentFilters": [
                {
                    "action": "VIEW",
                    "autoVerify": true,
                    "data": [
                        { "scheme": "https", "host": "yaar.buzz", "pathPrefix": "/buyer" },
                        { "scheme": "https", "host": "yaar.buzz", "pathPrefix": "/supplier" },
                        { "scheme": "https", "host": "www.yaar.buzz", "pathPrefix": "/buyer" },
                        { "scheme": "https", "host": "www.yaar.buzz", "pathPrefix": "/supplier" }
                    ],
                    "category": ["BROWSABLE", "DEFAULT"]
                }
            ]
        },
        "web": {
            "output": "single",
            "favicon": "./assets/images/yaar-logo-mark.png"
        },
        "plugins": [
            "expo-router",
            [
                "expo-splash-screen",
                {
                    "image": "./assets/images/yaar-logo-mark.png",
                    "imageWidth": 200,
                    "resizeMode": "contain",
                    "backgroundColor": "#090B13",
                    "dark": {
                        "backgroundColor": "#090B13"
                    }
                }
            ],
            "expo-secure-store",
            "expo-font",
            "expo-updates",
            [
                "expo-audio",
                {
                    "microphonePermission": "Allow Yaar to record a short voice note for your sourcing request."
                }
            ],
            [
                "expo-notifications",
                {
                    "icon": "./assets/images/logo-monochrome.png",
                    "color": "#F4511E",
                    "defaultChannel": "work"
                }
            ],
            [
                "expo-location",
                {
                    "locationWhenInUsePermission": "Allow Yaar to use your location to set the delivery area for a sourcing request."
                }
            ],
            [
                "expo-image-picker",
                {
                    "photosPermission": "Allow Yaar to attach product photos to sourcing requests.",
                    "cameraPermission": "Allow Yaar to take product photos for sourcing requests."
                }
            ]
        ],
        "experiments": {
            "typedRoutes": true,
            "reactCompiler": true
        },
        "extra": {
            "router": {},
            "eas": {
                "projectId": "a4db7c9f-ecc9-4e18-a366-3e31e9e6267d"
            }
        }
    }
}
