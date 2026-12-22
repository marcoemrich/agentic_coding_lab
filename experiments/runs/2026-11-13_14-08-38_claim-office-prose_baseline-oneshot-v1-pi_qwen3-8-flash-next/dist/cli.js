// CLI entry point for the MHPCO claim office.
// Reads a JSON scenario from stdin and writes the JSON results to stdout.
import { run } from './office.js';
function readAllStdin() {
    return new Promise((resolve) => {
        let data = '';
        process.stdin.setEncoding('utf8');
        process.stdin.on('data', (chunk) => {
            data += chunk;
        });
        process.stdin.on('end', () => resolve(data));
    });
}
async function main() {
    const raw = await readAllStdin();
    const scenario = JSON.parse(raw);
    const output = run(scenario);
    process.stdout.write(JSON.stringify(output) + '\n');
}
main().catch((err) => {
    process.stderr.write(String(err) + '\n');
    process.exitCode = 1;
});
