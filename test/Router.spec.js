import { Router } from '@chialab/synapse';
import { beforeAll, describe, expect, test } from 'vitest';

describe('Router', () => {
    test('should correctly initialize', () => {
        const router = new Router();

        expect(router.origin).toBeTypeOf('string');
        expect(router.base).toBe('/');
    });

    test('should normalize base', () => {
        expect(new Router({ origin: 'http://local', base: '/' }).base).toBe('/');
        expect(new Router({ origin: 'http://local', base: '' }).base).toBe('/');
        expect(new Router({ origin: 'http://local', base: 'base' }).base).toBe('/base');
        expect(new Router({ origin: 'http://local', base: 'base?test' }).base).toBe('/base');
        expect(new Router({ origin: 'http://local', base: 'base/' }).base).toBe('/base');
        expect(new Router({ origin: 'http://local', base: '/base' }).base).toBe('/base');
        expect(new Router({ origin: 'http://local', base: '/base/' }).base).toBe('/base');
    });

    test('should get path from url', () => {
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base')).toBe('/');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base?query')).toBe('/?query');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base/')).toBe('/');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base/?query')).toBe('/?query');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base/path')).toBe('/path');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('/base/path?query')).toBe(
            '/path?query'
        );
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('http://local/base')).toBe('/');
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('http://local/wrong')).toBeNull();
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('http://wrong/base')).toBeNull();
        expect(new Router({ origin: 'http://local', base: '/base' }).pathFromUrl('http://wrong')).toBeNull();
    });

    test('should resolve a path', () => {
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('')).toBe('/');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/')).toBe('/');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('test')).toBe('/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test')).toBe('/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('test/')).toBe('/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test/')).toBe('/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('//test//')).toBe('/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test?query')).toBe('/test?query');
    });

    test('should resolve a full path', () => {
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('', true)).toBe('http://local/');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/', true)).toBe('http://local/');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('test', true)).toBe('http://local/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test', true)).toBe('http://local/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('test/', true)).toBe('http://local/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test/', true)).toBe('http://local/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('//test//', true)).toBe('http://local/test');
        expect(new Router({ origin: 'http://local', base: '/' }).resolve('/test?query', true)).toBe(
            'http://local/test?query'
        );
    });

    test('should resolve a path with base', () => {
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('')).toBe('/base');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('/')).toBe('/base');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('test')).toBe('/base/test');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('/test')).toBe('/base/test');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('test/')).toBe('/base/test');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('/test/')).toBe('/base/test');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('//test//')).toBe('/base/test');
        expect(new Router({ origin: 'http://local', base: '/base' }).resolve('/test?query')).toBe('/base/test?query');
    });

    test('should resolve a path with base hash', () => {
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('')).toBe('/base#');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('/')).toBe('/base#');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('test')).toBe('/base#/test');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('/test')).toBe('/base#/test');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('test/')).toBe('/base#/test');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('/test/')).toBe('/base#/test');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('//test//')).toBe('/base#/test');
        expect(new Router({ origin: 'http://local', base: '/base#' }).resolve('/test?query')).toBe('/base#/test?query');
    });

    test('should resolve a path with a trailing slash', () => {
        const router = new Router({ origin: 'http://local', trailingSlash: true });
        expect(router.trailingSlash).toBe(true);
        expect(router.resolve('')).toBe('/');
        expect(router.resolve('test')).toBe('/test/');
        expect(router.resolve('/test/')).toBe('/test/');
        expect(router.resolve('/test/nested')).toBe('/test/nested/');
        expect(router.resolve('/test?query')).toBe('/test/?query');
        expect(router.resolve('/test/?query#hash')).toBe('/test/?query#hash');
        expect(router.resolve('/test', true)).toBe('http://local/test/');
        // A file keeps its name.
        expect(router.resolve('/feed.xml')).toBe('/feed.xml');
    });

    test('should resolve a path with base and a trailing slash', () => {
        const router = new Router({ origin: 'http://local', base: '/base', trailingSlash: true });
        expect(router.resolve('')).toBe('/base/');
        expect(router.resolve('test')).toBe('/base/test/');
        expect(router.resolve('/test?query')).toBe('/base/test/?query');
        // The routes still match without the slash.
        expect(router.pathFromUrl('/base/test/')).toBe('/test');
        expect(router.pathFromUrl('/base/test/?query')).toBe('/test?query');
    });

    test('should not add a trailing slash with base hash', () => {
        const router = new Router({ origin: 'http://local', base: '/base#', trailingSlash: true });
        expect(router.resolve('test')).toBe('/base#/test');
    });

    test('should not set trailing slash while running', async () => {
        const router = new Router({ origin: 'http://local' }, [{ pattern: '*', handler: (_req, res) => res }]);
        router.setTrailingSlash(true);
        expect(router.trailingSlash).toBe(true);
        await router.start('/');
        expect(() => router.setTrailingSlash(false)).toThrow('Cannot set trailing slash after router is started.');
        router.stop();
    });

    test('should navigate to a url with a trailing slash', async () => {
        const router = new Router({ origin: 'http://local', trailingSlash: true }, [
            {
                pattern: '/test',
                handler: (req, res) => {
                    res.setData(req.url.href);
                },
            },
        ]);
        await router.start('/');
        const response = await router.navigate('/test');
        expect(response.getData()).toBe('http://local/test/');
        expect(router.state.url).toBe('http://local/test/');
        const withQuery = await router.navigate('/test?query');
        expect(withQuery.getData()).toBe('http://local/test/?query');
        router.stop();
    });

    test('should navigate', async () => {
        const router = new Router(
            {
                origin: 'http://local',
            },
            [
                {
                    pattern: '/test',
                    handler: (req, res) => {
                        res.setData(req.url);
                    },
                },
            ]
        );

        await router.start();

        const response = await router.navigate('/test?test=1');
        expect(response.request.path.searchParams.get('test')).toBe('1');
        expect(response.data.href).toBe('http://local/test?test=1');
        expect(router.history.states[1].url).toBe('http://local/test?test=1');
    });

    test('should navigate with base', async () => {
        const router = new Router(
            {
                origin: 'http://local',
                base: '/base',
            },
            [
                {
                    pattern: '/test',
                    handler: (req, res) => {
                        res.setData(req.url);
                    },
                },
            ]
        );

        await router.start();

        const response = await router.navigate('/test');
        expect(response.data.href).toBe('http://local/base/test');
        expect(router.history.states[1].url).toBe('http://local/base/test');
    });

    test('should navigate with hashbang base', async () => {
        const router = new Router(
            {
                origin: 'http://local',
                base: '/#!/',
            },
            [
                {
                    pattern: '/test',
                    handler: (req, res) => {
                        res.setData(req.url);
                    },
                },
            ]
        );

        await router.start();

        const response = await router.navigate('/test?test=1');
        expect(response.request.path.searchParams.get('test')).toBe('1');
        expect(response.data.href).toBe('http://local/#!/test?test=1');
        expect(router.history.states[1].url).toBe('http://local/#!/test?test=1');
    });

    test('should navigate with hash', async () => {
        const router = new Router(
            {
                origin: 'http://local',
            },
            [
                {
                    pattern: '/test',
                    handler: (req, res) => {
                        res.setData(req.url);
                    },
                },
            ]
        );

        await router.start();

        const response = await router.navigate('/test');
        expect(response.data.href).toBe('http://local/test');
        expect(router.history.states[1].url).toBe('http://local/test');
        const response2 = await router.navigate('/test#test');
        expect(response2.data.href).toBe('http://local/test#test');
        expect(router.history.states[2].url).toBe('http://local/test#test');
    });

    describe('patterns', () => {
        let router;
        beforeAll(() => {
            router = new Router(
                {
                    base: '/base',
                },
                [
                    {
                        pattern: '/params/:action/:id',
                    },
                    {
                        pattern: '/params/:id',
                    },
                    {
                        pattern: '/params',
                    },
                ]
            );
        });

        test('should match empty params', async () => {
            const {
                request: { params },
            } = await router.navigate('/params');

            expect(Object.keys(params)).toHaveLength(0);
        });

        test('should match single param', async () => {
            const {
                request: { params },
            } = await router.navigate('/params/123');

            expect(Object.keys(params)).toHaveLength(1);
            expect(params.id).toBe('123');
        });

        test('should match single param with query string', async () => {
            const {
                request: { params },
            } = await router.navigate('/params/123?test');

            expect(Object.keys(params)).toHaveLength(1);
            expect(params.id).toBe('123');
        });

        test('should match multiple params', async () => {
            const {
                request: { params },
            } = await router.navigate('/params/view/123');

            expect(Object.keys(params)).toHaveLength(2);
            expect(params.action).toBe('view');
            expect(params.id).toBe('123');
        });
    });
});
