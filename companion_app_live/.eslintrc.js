module.exports = {
    root: true,
    extends: '@react-native',
    "extends": ['@react-native-community'],
    "parserOptions": {
        "ecmaVersion": 2020,
        "sourceType": "module",
        "ecmaFeatures": {
            "jsx": true
        }
    },
    "env": {
        "browser": true,
        "node": true,
        "es2021": true
    },
    "plugins": ["react", "react-native"],
    "rules": {
        "react/jsx-filename-extension": [1, { "extensions": [".js", ".jsx"] }],
        "react/react-in-jsx-scope": "off",
        "react-native/no-unused-styles": 2,
        "react-native/split-platform-components": 2,
        "react-native/no-inline-styles": 2,
        "react-native/no-color-literals": 2,
        "react-native/no-single-element-style-arrays": 2,
        "import/prefer-default-export": "off",
        "react/jsx-props-no-spreading": "off"
    }


};
