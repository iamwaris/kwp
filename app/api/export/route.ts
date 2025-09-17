import { NextResponse } from "next/server"
import prisma from "@/lib/prisma"
import ExcelJS from "exceljs"

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const start = searchParams.get("start")
    const end = searchParams.get("end")

    if (!start || !end) {
      return NextResponse.json({ error: "Missing date range" }, { status: 400 })
    }

    const startDate = new Date(start)
    const endDate = new Date(end)

    // Fetch data
    const entries = await prisma.entry.findMany({
      where: { date: { gte: startDate, lte: endDate } },
        include: { customer: true, location: true },
      orderBy: { date: "asc" },
    })

    const expenses = await prisma.expense.findMany({
      where: { date: { gte: startDate, lte: endDate } },
      orderBy: { date: "asc" },
    })

    // Create workbook
    const workbook = new ExcelJS.Workbook()

    // === Entries Sheet ===
    const entrySheet = workbook.addWorksheet("Entries")
  // Entries sheet headers
entrySheet.columns = [
  { header: "Date", key: "date", width: 15 },
   { header: "Day", key: "day", width: 15 },    // e.g. "Thursday"
  { header: "Month", key: "month", width: 15 }, // e.g. "September"
  { header: "Quantity", key: "quantity", width: 10 },
  { header: "Kg", key: "kg", width: 10 },
  { header: "Cost / Kg", key: "costPerKg", width: 12 },
  { header: "Handling Cost", key: "handlingCost", width: 15 },
  { header: "Buggage Cost", key: "buggageCost", width: 15 },
  { header: "Avg Buggage", key: "avgBuggage", width: 15 },
  { header: "Client Charge", key: "clientCharge", width: 15 },
  { header: "% of Buggage", key: "percentOfBuggage", width: 15 },
  { header: "Gross Profit", key: "grossProfit", width: 15 },
  { header: "Location", key: "location", width: 20 },
  { header: "Customer", key: "customer", width: 25 }
]

    // Header style
    entrySheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } }
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF4472C4" } }
      cell.alignment = { horizontal: "center" }
    })

    // Add rows
    entries.forEach((e) => {
     entrySheet.addRow({
    date: e.date,
     day: e.date.toLocaleDateString("en-US", { weekday: "long" }), // e.g. "Thursday"
    month: e.date.toLocaleDateString("en-US", { month: "long" }), // e.g. "September"
    quantity: e.quantity,
    kg: e.kg,
    costPerKg: e.costPerKg,
    handlingCost: e.handlingCost,
    buggageCost: e.buggageCost,
    avgBuggage: e.avgBuggage,
    clientCharge: e.clientCharge,
    percentOfBuggage: e.percentOfBuggage,
    grossProfit: e.grossProfit,
    location: e.location?.name ?? "N/A",
    customer: `${e.customer.firstName} ${e.customer.lastName}`
  })
    })
// Currency formatting
;["costPerKg","handlingCost","buggageCost","avgBuggage","clientCharge","grossProfit","airportCost","customs","deliveryCost","totalExpense"].forEach(key => {
    
   
})

// Percentage formatting
entrySheet.getColumn("percentOfBuggage").numFmt = "0.00%"
    // Format columns
    entrySheet.getColumn("date").numFmt = "dd/mm/yyyy"
    

    // === Expenses Sheet ===
    const expenseSheet = workbook.addWorksheet("Expenses")
   // Expenses sheet headers
expenseSheet.columns = [
  { header: "Date", key: "date", width: 15 },
  { header: "Airport Cost", key: "airportCost", width: 15 },
  { header: "Customs", key: "customs", width: 15 },
  { header: "Delivery Cost", key: "deliveryCost", width: 15 },
  { header: "Total Expense", key: "totalExpense", width: 15 }
]
// Make headers bold
entrySheet.getRow(1).font = { bold: true }
expenseSheet.getRow(1).font = { bold: true }

    expenseSheet.getRow(1).eachCell((cell) => {
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } }
      cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFED7D31" } }
      cell.alignment = { horizontal: "center" }
    })

    expenses.forEach((ex) => {
      expenseSheet.addRow({
    date: ex.date,
    airportCost: ex.airportCost,
    customs: ex.customs,
    deliveryCost: ex.deliveryCost,
    totalExpense: ex.totalExpense
  })
    })

    expenseSheet.getColumn("date").numFmt = "dd/mm/yyyy"
    ;["airportCost","customs","deliveryCost","totalExpense"].forEach(key => {
      expenseSheet.getColumn(key).numFmt = '"$"#,##0.00;[Red]\-"$"#,##0.00'
    })

    // Write to buffer
    const buffer = await workbook.xlsx.writeBuffer()

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Disposition": `attachment; filename="report_${start}_${end}.xlsx"`,
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    })
  } catch (err: any) {
    console.error("Export error:", err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
