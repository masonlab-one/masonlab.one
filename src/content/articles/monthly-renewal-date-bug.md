---
title: Your monthly subscription renews on the wrong day after February
description: A subscription that starts on 31 January should renew on 31 March, but a lot of billing code picks 28 March. Why it happens in .NET, and how to fix it.
published: 2026-12-26
topics: [.NET, Billing]
---

A customer subscribes on 31 January. February has no 31st, so the first renewal falls on 28 February. When is the next one?

It should be 31 March. In a lot of hand-written billing code it is 28 March, and the date never goes back.

## The bug

This looks right:

```csharp
var periodEnd = new DateTime(2027, 1, 31, 9, 0, 0, DateTimeKind.Utc);

for (var i = 0; i < 4; i++)
{
    periodEnd = periodEnd.AddMonths(1);
    Console.WriteLine($"{periodEnd:yyyy-MM-dd}");
}
```

It prints:

```text
2027-02-28
2027-03-28
2027-04-28
2027-05-28
```

`AddMonths` is not broken. When the target month is too short, it [uses that month’s last valid day](https://learn.microsoft.com/dotnet/api/system.datetime.addmonths). The problem is adding a month to a date that has already been shortened. After February, nothing in your data remembers the 31st.

The customer notices as well. Twelve monthly payments from 31 January 2027 should cover 365 days. This loop ends on 28 January 2028, which is 362.

## The fix: count from the anchor

Store the date the billing cycle started and never change it at renewal. Work out every period end from that date, not from the previous end.

```csharp
static DateTime NextPeriodEnd(DateTime anchor, DateTime periodEnd, int months)
{
    var elapsed = (periodEnd.Year - anchor.Year) * 12 + periodEnd.Month - anchor.Month;
    return anchor.AddMonths(elapsed + months);
}
```

Call it four times from 31 January:

```text
2027-02-28
2027-03-31
2027-04-30
2027-05-31
```

Short months still use their last day, but the shorter day no longer sticks.

Stripe follows the same rule. Its documentation says a subscription anchored on 31 January [bills on 28 February, then 31 March, then 30 April](https://docs.stripe.com/billing/subscriptions/billing-cycle).

## Three cases to test

**Yearly plans that start on 29 February.** Add one year at a time and a plan from 29 February 2028 reaches 28 February 2032. Count from the anchor and it reaches 29 February 2032.

**Time zones.** 8 pm UTC on 31 January is already 1 February in Karachi. Decide whether the billing day belongs to UTC or to the customer, then use that choice everywhere.

**A deliberate new cycle.** An immediate upgrade or a return after cancelling may start a new cycle. That is the time to set a new anchor. An ordinary renewal is not.

## A test worth keeping

```csharp
[Fact]
public void Renewal_returns_to_the_31st_after_February()
{
    var anchor = new DateTime(2027, 1, 31, 9, 0, 0, DateTimeKind.Utc);

    var february = NextPeriodEnd(anchor, anchor, 1);
    var march = NextPeriodEnd(anchor, february, 1);

    Assert.Equal(new DateTime(2027, 2, 28, 9, 0, 0, DateTimeKind.Utc), february);
    Assert.Equal(new DateTime(2027, 3, 31, 9, 0, 0, DateTimeKind.Utc), march);
}
```

If your code fails it, look for subscribers whose billing day changed after a short month. You will need to decide whether to move them back.

## If you would rather not write this yourself

I maintain [MasonLab.Subscriptions](https://github.com/masonlab-one/subscriptions), a free, open-source billing engine for .NET 10 and 11. It keeps the anchor for you:

```csharp
periodEnd = BillingPeriods.End(anchor, periodEnd, BillingInterval.Monthly);
```

It also covers trials, grace periods, plan changes and customers who pay by bank transfer. It has not reached version 1.0 yet, so the API may still change. If Stripe Billing already runs your subscriptions, Stripe handles this date for you and you don’t need the package for it.

How does your billing code treat the 31st? If you have met a stranger case, [open an issue](https://github.com/masonlab-one/subscriptions/issues) and tell me about it.

*This article was drafted with AI, and I read it before publishing.*
