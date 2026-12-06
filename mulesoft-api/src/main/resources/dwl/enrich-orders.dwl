%dw 2.0
output application/json
fun label(s) = s match {
  case "NEW" -> "Processing"
  case "SHIPPED" -> "On the way"
  case "DELIVERED" -> "Delivered"
  case "CANCELLED" -> "Cancelled"
  else -> "Unknown"
}
fun daysSince(d) = floor(((now() as Number {unit: "seconds"}) - (d as DateTime as Number {unit: "seconds"})) / 86400)
---
(payload filter ((o) -> isEmpty(vars.status) or upper(o.status) == upper(vars.status)))
  map ((o) -> {
    id: o.id,
    customer: o.customer.name,
    city: o.customer.city,
    status: o.status,
    statusLabel: label(o.status),
    orderDate: o.orderDate,
    daysSinceOrder: daysSince(o.orderDate),
    itemCount: sizeOf(o.items),
    totalAmount: sum(o.items map ($.qty * $.price)),
    currency: o.currency,
    items: o.items
  })
