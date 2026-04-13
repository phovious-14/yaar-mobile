export default {
    "expo": {
        "name": "Yaar",
        "slug": "mobile",
        "version": "1.0.1",
        "orientation": "portrait",
        "icon": "./assets/images/logo-icon.png",
        "scheme": "yaar",
        "userInterfaceStyle": "automatic",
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
            "bundleIdentifier": "com.yaar.mobile",
            "associatedDomains": [
                "applinks:yaar.buzz"
            ]
        },
        "android": {
            "versionCode": 11,
            "enableProguardInReleaseBuilds": true,
            "adaptiveIcon": {
                "backgroundColor": "#000000",
                "foregroundImage": "./assets/images/logo-icon.png",
                "backgroundImage": "./assets/images/android-icon-background.png",
                "monochromeImage": "./assets/images/android-icon-monochrome.png"
            },
            "edgeToEdgeEnabled": true,
            "googleServicesFile": process.env.GOOGLE_SERVICES_JSON || "./google-services.json",
            "predictiveBackGestureEnabled": false,
            "config": {
                "googleMaps": {
                    "apiKey": process.env.GOOGLE_MAPS_API_KEY
                }
            },
            "package": "com.yaar.mobile",
            "intentFilters": [
                {
                    "action": "VIEW",
                    "data": [
                        {
                            "scheme": "https",
                            "host": "yaar.buzz",
                            "pathPrefix": "/drop"
                        },
                        {
                            "scheme": "https",
                            "host": "yaar.buzz",
                            "pathPattern": ".*"
                        },
                        {
                            "scheme": "yaar",
                            "host": "drop"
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
                    "image": "./assets/images/logo-icon.png",
                    "imageWidth": 200,
                    "resizeMode": "contain",
                    "backgroundColor": "#ffffff",
                    "dark": {
                        "backgroundColor": "#000000"
                    }
                }
            ],
            "expo-web-browser",
            "expo-updates",
            "@react-native-community/datetimepicker",
            [
                "expo-notifications",
                {
                    "icon": "./assets/images/logo-icon.png",
                    "color": "#ffffff"
                }
            ],
            [
                "expo-location",
                {
                    "locationAlwaysPermissionMsg": "Allow Yaar to use your location even when the app is in the background to show tasks near you.",
                    "isAndroidBackgroundLocationEnabled": true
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
