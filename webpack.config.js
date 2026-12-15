var path = require('path');

var distpath = path.resolve(__dirname, 'dist');

var rules = [
    {
        test: /.*\.css$/,
        use: [ 'style-loader', 'css-loader' ]
    }
];

var nohInsectsConfig = {
    mode: 'production',
    entry: './src/noh_insects.js',
    output: { path: distpath, filename: 'noh_insects.js', library: "noh-insects", libraryTarget: "umd" },
    module: { rules: rules }
};

var nohInsectsTestsConfig = {
    mode: 'production',
    entry: './src/noh_insects_tests.js',
    output: { path: distpath, filename: 'noh_insects_tests.js' },
    module: { rules: rules }
};

var nohInsectsDemoConfig = {
    mode: 'development',
    entry: './src/noh_insects_demo.js',
    output: { path: distpath, filename: 'noh_insects_demo.js' },
    module: { rules: rules }
};

const verifyJQuery = {
    apply(compiler) {
        compiler.hooks.compilation.tap('VerifyJQuery', compilation => {
            compilation.hooks.finishModules.tap('VerifyJQuery', modules => {
                const jquery = [...modules].filter(module =>
                    /[\\/]node_modules[\\/]jquery[\\/](dist|dist-module)[\\/]jquery(?:\.module)?\.js$/.test(module.resource)
                );
                if (jquery.length !== 1) {
                    compilation.errors.push(new Error(`Expected one jQuery module in ${compiler.options.output.filename}, found ${jquery.length}`));
                }
            });
        });
    }
};

module.exports = (env = {}) => {
    if (!env.WEBPACK_SERVE) {
        const builds = [nohInsectsConfig, nohInsectsTestsConfig, nohInsectsDemoConfig];
        return env.verifyBundles ? builds.map(build => ({ ...build, plugins: [verifyJQuery] })) : builds;
    }

    const build = env.demo ? nohInsectsDemoConfig : nohInsectsTestsConfig;
    const page = env.demo ? '/noh_insects_demo.html' : '/noh_insects_tests.html';
    return {
        ...build,
        mode: 'development',
        output: { ...build.output, publicPath: '/dist/' },
        devServer: {
            host: '127.0.0.1',
            open: [page],
            static: { directory: __dirname, serveIndex: false }
        }
    };
};
