const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.extraNodeModules = {
    '@database': `${__dirname}/src/RemedioJa/database`,
    '@components': `${__dirname}/src/RemedioJa/components`,
    '@contexts': `${__dirname}/src/RemedioJa/contexts`,
    '@services': `${__dirname}/src/RemedioJa/services`,
    '@types': `${__dirname}/src/RemedioJa/types`,
};

module.exports = config;