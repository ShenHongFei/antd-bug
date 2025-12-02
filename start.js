import fsp from 'node:fs/promises'

import Webpack from 'webpack'
import WebpackDevServer from 'webpack-dev-server'

let webpack = Webpack({
    mode: 'development',
    
    devtool: false,
    
    experiments: {
        outputModule: true,
    },
    
    entry: {
        'index.js': './index.tsx'
    },
    
    target: ['web', 'es2024'],
    
    output: {
        filename: '[name]',
        globalObject: 'globalThis',
        module: true,
        library: {
            type: 'module'
        },
        chunkLoading: false
    },
    
    externalsType: 'global',
    
    externals: {
        react: 'React',
        'react/jsx-runtime': 'ReactJSX',
        'react-dom': 'ReactDOM',
        'react-dom/client': 'ReactDOMClient',
        
        antd: 'antd'
    },
    
    module: {
        rules: [
            {
                test: /\.tsx?$/,
                loader: 'ts-loader',
                exclude: /node_modules/,
                options: {
                    configFile: './tsconfig.json',
                    onlyCompileBundledFiles: true,
                    transpileOnly: true,
                    compilerOptions: {
                        module: 'ESNext',
                        target: 'ES2024',
                        moduleResolution: 'Bundler',
                        declaration: false,
                        noEmit: false,
                        allowImportingTsExtensions: false,
                    }
                }
            }
        ]
    },
    
    optimization: {
        minimize: false
    },
    
    cache: false,
})


let server = new WebpackDevServer(
    {
        hot: false,
        liveReload: false,
        open: true
    },
    webpack)
    

await Promise.all([
    fsp.copyFile('node_modules/dayjs/dayjs.min.js', 'public/dayjs.min.js'),
    fsp.copyFile('node_modules/antd/dist/antd.js', 'public/antd.js')
])

await server.start()
