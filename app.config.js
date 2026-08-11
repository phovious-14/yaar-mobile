export default {
    "expo": {
        "name": "Yaar",
        "slug": "mobile",
        "version": "1.1.3",
        "orientation": "portrait",
        "icon": "./assets/images/logo-icon.png",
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
            "buildNumber": "18",
            "bundleIdentifier": "com.yaar.mobile",
            "associatedDomains": []
        },
        "android": {
            "versionCode": 19,
            "enableProguardInReleaseBuilds": true,
            "adaptiveIcon": {
                "backgroundColor": "#090B13",
                "foregroundImage": "./assets/images/logo-foreground.png",
                "monochromeImage": "./assets/images/logo-monochrome.png"
            },
            "edgeToEdgeEnabled": true,
            "googleServicesFile": process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
            "predictiveBackGestureEnabled": false,
            "package": "com.yaar.mobile",
            "intentFilters": []
        },
        "web": {
            "output": "single",
            "favicon": "./assets/images/logo-icon.png"
        },
        "plugins": [
            "expo-router",
            [
                "expo-splash-screen",
                {
                    "image": "./assets/images/logo-foreground.png",
                    "imageWidth": 200,
                    "resizeMode": "contain",
                    "backgroundColor": "#090B13",
                    "dark": {
                        "backgroundColor": "#090B13"
                    }
                }
            ],
            "expo-secure-store",
            "expo-updates",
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
