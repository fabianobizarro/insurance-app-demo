# Premium calculation

This is description of the Premium calculations.
The calculation is cumulative, which means that a premium value depends on the value of the previous premium calculation.

It follows the order:

```math
Risk Premium > Commercial Premium > Gross Premium > Premium
```

---

## Risk Premium

The risk premium is the base and initial risk, where the other risks will be calculaed besed on it

```math
PolicyDuration (in days) = end date - start date
RiskRate = PolicyDuration
  >= 12 months: 0.02
  >= 10 months: 0.01
  >= 6 months:  0.002
  >= 1 month:   0.001

RiskPremium = Sum(coverages.insuredAmount) * RiskRate
```

## Commercial Premium

The commercial Premium is calculated based on the Risk Premium + commercial rates

The Commercial Rate is set as 2%

```math
CommercialRate = RiskPremium * Comercial Rate
CommercialPremium = RiskPremium + CommercialRate
```

## Gross Premium

The Gross Premium is calculaed based on the Global Tax + Profit Rate

Global Tax is inspired by the Brazilian IOF

```math
GlobalTax Rate = 0.1 (10%)
ProfitRate = 0.05 (5%)

Profit = CommercialPremium * ProfitRate
Tax = CommercialPremium * GlobalTax
GrossPremium = CommercialPremium + GlobalTax + Profit
```

## Premium

The Premium is the value paid by the client, it does not include the Global Tax

```math
Premium = GrossPremium - Tax
```
