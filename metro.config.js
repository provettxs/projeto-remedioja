const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
    '@database': `${__dirname}/src/RemedioJa/database`,
};

module.exports = config;