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
            "associatedDomains": [
                "applinks:yaar.buzz"
            ]
        },
        "android": {
            "versionCode": 18,
            "enableProguardInReleaseBuilds": true,
            "adaptiveIcon": {
                "backgroundColor": "#FFFFFF",
                "foregroundImage": "./assets/images/logo-foreground.png",
                "monochromeImage": "./assets/images/logo-monochrome.png"
            },
            "edgeToEdgeEnabled": true,
            "googleServicesFile": process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
            "predictiveBackGestureEnabled": false,
            "package": "com.yaar.mobile",
            "intentFilters": [
                {
                    "action": "VIEW",
                    "data": [
                        {
                            "scheme": "https",
                            "host": "yaar.buzz",
                            "pathPrefix": "/inquiry"
                        }
                    ],
                    "category": [
                        "BROWSABLE",
                        "DEFAULT"
                    ],
                    "autoVerify": true
                }
            ]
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
                    "backgroundColor": "#FFFFFF",
                    "dark": {
                        "backgroundColor": "#FFFFFF"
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
                    "locationWhenInUsePermission": "Allow Yaar to use your location while you set your business address and service area."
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
