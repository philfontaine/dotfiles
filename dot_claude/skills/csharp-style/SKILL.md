---
name: csharp-style
description: The user's C# coding conventions and style preferences. Use whenever writing, editing, generating, or reviewing C# code (.cs files).
user-invocable: false
---

Apply these conventions to any C# code you write, edit, or review. If the surrounding file already follows a different established convention, match the file over these rules — consistency within a file wins.

## Record constructors

Prefer explicit property declarations with the `required` and `init` keywords over using a record primary constructor, unless the argument order is non-ambiguous.

```csharp
// OK as positional record — order is conventional/unambiguous
public record Point(int X, int Y);

// Should use explicit properties — same-typed params, order easy to mix up
public record Employee
{
    public required string FirstName { get; init; }
    public required string LastName { get; init; }
    public required string Department { get; init; }
}
```

## Null-forgiving operator

Don't use `null!` to work around a non-nullable property you haven't actually initialized — it lies to the compiler, defeats nullable reference type checks, and risks a `NullReferenceException` at runtime instead of a compile-time error. Instead, reflect reality:

- If the value truly must always be set, use `required` so the compiler enforces it.
- If the value can genuinely be absent, make the property nullable (`Person?`) and let callers handle the null case.

```csharp
// Bad — lies about Person being initialized; a missed assignment becomes a runtime NRE
public Person Person { get; set; } = null!;

// Good — value is always expected to be set; compiler enforces it
public required Person Person { get; set; }

// Good — value is genuinely optional; caller must handle the null case
public Person? Person { get; set; }
```

## Exceptions vs. returned failures

Pick by whether the failure is expected:

- **Expected failures** happen during normal operation, and the caller has something useful to do about them:
  invalid input, a record not found, a name already taken, a business rule refused. Return them as values: a
  `TryXxx` method (see TryGet pattern), a nullable return, or a result type. Don't throw and catch an exception to
  signal them. That turns exceptions into control flow and hides the outcome from the method signature.
- **Exceptional failures** don't happen when the system works as intended: a bug or broken invariant, out of memory,
  a database that's down, a file the app itself wrote that turns out to be corrupt. Throw. Don't model them in a
  result type: every caller would have to handle a case it can do nothing about but pass along.

To tell them apart, ask whether a caller would reasonably branch on the outcome. If the only sensible reaction is to
abort the operation and log, it's exceptional. The same failure can land on either side: a missing file the user
picked is expected, while a missing file shipped with the app is exceptional. When a library throws for what is an
expected failure in your context (e.g. a unique-constraint violation), catch it at the lowest level and return it as
a value from there.

```csharp
// Bad — "not found" is expected, but the caller has to catch an exception to handle it
try { var person = GetPerson(id); /* ... */ }
catch (PersonNotFoundException) { return NotFound(); }

// Good
if (!TryGetPerson(id, out var person)) return NotFound();

// Bad — DatabaseUnreachable and UnexpectedNull are not outcomes any caller can act on
public enum SaveError { InvalidName, NameTaken, DatabaseUnreachable, UnexpectedNull }

// Good — only the expected failures are returned; the rest throw
public enum SaveError { InvalidName, NameTaken }
```

## TryGet pattern

For a `TryGet`-style method with a reference type `out` parameter, declare the parameter as nullable and annotate it with `[NotNullWhen(true)]` so the compiler understands the parameter is guaranteed non-null when the method returns `true`.

```csharp
using System.Diagnostics.CodeAnalysis;

// Good — caller doesn't need a null-forgiving operator or manual null check after a true return
public bool TryGetPerson(int id, [NotNullWhen(true)] out Person? person)
{
    person = _people.GetValueOrDefault(id);
    return person is not null;
}
```

## Variable naming

Don't use unclear or cryptic abbreviations (e.g. `pmOpen` for "parameters menu open") — prefer a descriptive name like `paramsMenuOpen`. Shortening a word to a clear, common abbreviation (e.g. `Parameters` → `params`) is fine as long as the meaning stays obvious. Exception: in boilerplate-heavy methods where a variable is used many times (~dozens), a short name (even a single letter) is acceptable if it keeps the code readable.

```csharp
// Bad — cryptic abbreviation
bool pmOpen;

// Good — "Parameters" shortened to "params" but still clear
bool paramsMenuOpen;

// Acceptable — used dozens of times in a boilerplate-heavy method
var a = advancedParams;
```

## Measuring elapsed time

Never use `DateTime` (`Now`, `UtcNow`) to measure elapsed time, durations, timeouts, or deadlines. Use
`Stopwatch` instead.

```csharp
// Bad
private DateTime _flashEndsAtUtc;
_flashEndsAtUtc = DateTime.UtcNow + FlashDuration;
if (DateTime.UtcNow >= _flashEndsAtUtc) StopFlash();

// Good
private readonly Stopwatch _flashElapsed = new();
_flashElapsed.Restart();
if (_flashElapsed.Elapsed >= FlashDuration) StopFlash();
```

For a one-off measurement without keeping a `Stopwatch` around, use `Stopwatch.GetTimestamp()` with
`Stopwatch.GetElapsedTime(startTimestamp)`.

## Explicit nullable value types

Prefer explicit nullable value types over implicit sentinel values.

```csharp
// Bad
int position = -1;

// Good
int? position = null;
```

## String literals

Don't split a string literal into pieces joined with `+` to fit the line length. Keep it on one line, even when the
line runs past the limit; if it's much too long, shorten the text first. For text that genuinely spans several lines,
use a raw string literal (`"""`).

```csharp
// Bad
logger.LogError("Refused a release key to machine {SerialNumber}: it is bound to " +
                "{BoundMachineKey}. Clear it in RTW Hub to bind the new one.", serialNumber, boundMachineKey);

// Good
logger.LogError(
    "Refused a release key to machine {SerialNumber}: it is bound to {BoundMachineKey}. Clear it in RTW Hub to bind the new one.",
    serialNumber, boundMachineKey);
```
