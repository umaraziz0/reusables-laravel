<?php

declare(strict_types=1);

use App\Actions\Starter\InitializeProject;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Process;
use Illuminate\Support\Str;

/**
 * Copies the template's real files into a temporary project so the action runs on them.
 */
function temporaryProjectCopy(): string
{
    $projectPath = storage_path('framework/testing/initialize-project-' . uniqid());

    $files = [
        ...array_diff(InitializeProject::RENAMED_FILES, ['.env']),
        ...InitializeProject::DEVELOPMENT_WORKFLOWS,
        'CHANGELOG.md',
        ...array_map(
            fn (string $path): string => InitializeProject::CHANGESET_DIRECTORY . '/' . basename($path),
            File::glob(base_path(InitializeProject::CHANGESET_DIRECTORY . '/*.md')),
        ),
    ];

    foreach ($files as $file) {
        File::ensureDirectoryExists(dirname("{$projectPath}/{$file}"));
        File::copy(base_path($file), "{$projectPath}/{$file}");
    }

    return $projectPath;
}

/**
 * The action deletes pending changesets instead of renaming them.
 */
function isPendingChangeset(string $file): bool
{
    return Str::is(InitializeProject::CHANGESET_DIRECTORY . '/*.md', $file)
        && $file !== InitializeProject::CHANGESET_DIRECTORY . '/README.md';
}

beforeEach(function (): void {
    $this->projectPath = temporaryProjectCopy();

    // These tests run the action on copies of the template's own files, which
    // `starter:init` has already rewritten in a project made from this template.
    if (File::json(base_path('composer.json'))['name'] !== InitializeProject::TEMPLATE_REPOSITORY) {
        $this->markTestSkipped('starter:init already ran on this project.');
    }
});

afterEach(function (): void {
    File::deleteDirectory($this->projectPath);
});

test('every tracked file that names the template is one the action rewrites', function (): void {
    $templateIdentifiers = ['reusables-laravel', 'reusables_laravel', 'Reusables Laravel', 'Laravel & Vue Reusables'];

    $allowedFiles = [
        ...InitializeProject::RENAMED_FILES,
        'CHANGELOG.md',
        'app/Actions/Starter/InitializeProject.php',
        'tests/Feature/InitializeProjectTest.php',
    ];

    $trackedFiles = array_filter(explode("\0", Process::path(base_path())->run(['git', 'ls-files', '-z'])->throw()->output()));

    $filesNamingTheTemplate = array_filter(
        $trackedFiles,
        fn (string $file): bool => File::isFile(base_path($file))
            && Str::contains(File::get(base_path($file)), $templateIdentifiers),
    );

    $missedFiles = array_filter(
        array_diff($filesNamingTheTemplate, $allowedFiles),
        fn (string $file): bool => ! isPendingChangeset($file),
    );

    expect($missedFiles)->toBeEmpty('Add to InitializeProject::RENAMED_FILES: ' . implode(', ', $missedFiles));
});

test('it renames every reference to the template in the files it rewrites', function (): void {
    $changedFiles = resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    foreach (File::allFiles($this->projectPath, hidden: true) as $file) {
        expect($file->getContents())
            ->not->toContain('reusables', $file->getRelativePathname())
            ->not->toContain('Reusables', $file->getRelativePathname());
    }

    expect($changedFiles)->toContain('composer.json', 'phpunit.xml', '.github/workflows/ci.yml', 'AGENTS.md')
        ->and(File::json("{$this->projectPath}/composer.json")['name'])->toBe('acme/portal')
        ->and(File::get("{$this->projectPath}/.env.example"))->toContain('APP_NAME=acme-portal', 'DB_DATABASE=acme_portal')
        ->and(File::get("{$this->projectPath}/phpunit.xml"))->toContain('value="acme_portal_testing"')
        ->and(File::get("{$this->projectPath}/README.md"))->toStartWith('# Acme Portal');
});

test('it resets the version and changelog', function (): void {
    resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect(File::json("{$this->projectPath}/package.json"))->toMatchArray(['name' => 'acme-portal', 'version' => InitializeProject::INITIAL_VERSION])
        ->and(File::json("{$this->projectPath}/composer.json"))->not->toHaveKey('version')
        ->and(File::get("{$this->projectPath}/CHANGELOG.md"))->toBe("# Changelog\n");
});

test('it deletes the template\'s pending changesets but keeps the changeset readme', function (): void {
    $changesetDirectory = "{$this->projectPath}/" . InitializeProject::CHANGESET_DIRECTORY;
    File::put("{$changesetDirectory}/brave-owls-sing.md", "---\n'reusables-laravel': patch\n---\n\nFix a thing.\n");

    $changedFiles = resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect($changedFiles)->toContain(InitializeProject::CHANGESET_DIRECTORY . '/brave-owls-sing.md')
        ->and(File::glob("{$changesetDirectory}/*.md"))->toBe(["{$changesetDirectory}/README.md"])
        ->and(File::json("{$changesetDirectory}/config.json")['changelog'][1]['repo'])->toBe('acme/portal');
});

test('it runs the development workflows on dev instead of main', function (string $workflow): void {
    $changedFiles = resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect($changedFiles)->toContain($workflow)
        ->and(File::get("{$this->projectPath}/{$workflow}"))
        ->toContain("  push:\n    branches:\n      - dev\n")
        ->not->toMatch('/\bmain\b/');
})->with(InitializeProject::DEVELOPMENT_WORKFLOWS);

test('it updates the readme to say the baseline runs on dev', function (): void {
    resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect(File::get("{$this->projectPath}/README.md"))->toContain('tia-baseline.yml` runs on every push to `dev`');
});

test('it sets the description and keeps composer.json valid json', function (): void {
    $description = 'Client portal for "Acme" $1 \\ ünïcode';

    resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal', $description);

    expect(File::json("{$this->projectPath}/composer.json")['description'])->toBe($description);
});

test('it also renames a local .env when one exists', function (): void {
    File::copy(base_path('.env.example'), "{$this->projectPath}/.env");

    $changedFiles = resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect($changedFiles)->toContain('.env')
        ->and(File::get("{$this->projectPath}/.env"))->toContain('APP_URL=https://acme-portal.test');
});

test('running it again changes nothing', function (): void {
    resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal');

    expect(resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'acme/portal'))->toBeEmpty();
});

test('it lowercases the composer package name but keeps the repository case elsewhere', function (): void {
    resolve(InitializeProject::class)->handle($this->projectPath, 'acme-portal', 'Acme/Portal');

    expect(File::json("{$this->projectPath}/composer.json")['name'])->toBe('acme/portal')
        ->and(File::get("{$this->projectPath}/README.md"))->toContain('github.com/Acme/Portal');
});
