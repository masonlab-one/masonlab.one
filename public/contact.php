<?php
// Contact form handler for Hostinger web hosting. Sends the message to the studio inbox.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const TO = 'hello@masonlab.one';
const FROM = 'MasonLab website <hello@masonlab.one>';

function reply(int $code, array $body): void
{
    http_response_code($code);
    echo json_encode($body);
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    reply(405, ['ok' => false, 'error' => 'Use the form on the contact page.']);
}

$field = static fn (string $k, int $max): string => mb_substr(trim((string) ($_POST[$k] ?? '')), 0, $max);
$oneLine = static fn (string $v): string => preg_replace('/[\r\n]+/', ' ', $v) ?? '';

// Bots: hidden field filled in, or the form sent within 3 seconds of loading. Pretend success.
$started = (int) ($_POST['started'] ?? 0);
if ($field('website', 200) !== '' || ($started > 0 && (int) (microtime(true) * 1000) - $started < 3000)) {
    reply(200, ['ok' => true]);
}

$name = $oneLine($field('name', 120));
$email = $oneLine($field('email', 200));
$company = $oneLine($field('company', 160));
$need = $oneLine($field('need', 80));
$message = $field('message', 5000);

if ($name === '' || $message === '') {
    reply(422, ['ok' => false, 'error' => 'Please fill in your name and message.']);
}
if (filter_var($email, FILTER_VALIDATE_EMAIL) === false) {
    reply(422, ['ok' => false, 'error' => 'Please check your email address.']);
}

$subject = '=?UTF-8?B?' . base64_encode("Website enquiry: {$need} ({$name})") . '?=';
$body = "Name: {$name}\nEmail: {$email}\nCompany: {$company}\nNeed: {$need}\n\n{$message}\n";
$headers = implode("\r\n", [
    'From: ' . FROM,
    'Reply-To: ' . $email,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
]);

if (!mail(TO, $subject, $body, $headers, '-f hello@masonlab.one')) {
    reply(500, ['ok' => false, 'error' => 'Your message could not be sent.']);
}
reply(200, ['ok' => true]);
