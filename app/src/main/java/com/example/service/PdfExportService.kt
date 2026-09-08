package com.example.service

import android.content.Context
import android.content.Intent
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.pdf.PdfDocument
import androidx.core.content.FileProvider
import com.example.data.model.ShoppingListItemEntity
import java.io.File
import java.io.FileOutputStream
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object PdfExportService {

    fun generateShoppingListPdf(
        context: Context,
        householdName: String,
        items: List<ShoppingListItemEntity>
    ): Result<File> {
        return try {
            val pdfDocument = PdfDocument()
            val pageWidth = 595 // A4 width at 72 dpi
            val pageHeight = 842 // A4 height at 72 dpi

            val pageInfo = PdfDocument.PageInfo.Builder(pageWidth, pageHeight, 1).create()
            val page = pdfDocument.startPage(pageInfo)
            val canvas: Canvas = page.canvas

            val paint = Paint()
            val titlePaint = Paint()
            val boldPaint = Paint()
            val textPaint = Paint()
            val smallPaint = Paint()
            val borderPaint = Paint()
            val bgPaint = Paint()

            // Header Background Banner
            bgPaint.color = Color.parseColor("#1B5E20") // Nigerian Forest Green
            bgPaint.style = Paint.Style.FILL
            canvas.drawRect(0f, 0f, pageWidth.toFloat(), 95f, bgPaint)

            // App Title in Header
            titlePaint.color = Color.WHITE
            titlePaint.textSize = 20f
            titlePaint.isFakeBoldText = true
            titlePaint.isAntiAlias = true
            canvas.drawText("NIGERIAN SMART MEAL PLANNER", 36f, 42f, titlePaint)

            // Subtitle
            paint.color = Color.parseColor("#C8E6C9") // Light Green accent
            paint.textSize = 12f
            paint.isAntiAlias = true
            canvas.drawText("Market Shopping List & Budget Estimate", 36f, 62f, paint)

            val currentDate = SimpleDateFormat("EEEE, dd MMMM yyyy", Locale.getDefault()).format(Date())
            paint.color = Color.parseColor("#E8F5E9")
            paint.textSize = 10f
            canvas.drawText("Generated: $currentDate", 36f, 80f, paint)

            // Household & Summary Card
            var yOffset = 118f
            val summaryCardRect = RectF(36f, yOffset, (pageWidth - 36).toFloat(), yOffset + 54f)
            bgPaint.color = Color.parseColor("#F1F8E9") // Very soft light green
            canvas.drawRoundRect(summaryCardRect, 8f, 8f, bgPaint)

            borderPaint.color = Color.parseColor("#C5E1A5")
            borderPaint.style = Paint.Style.STROKE
            borderPaint.strokeWidth = 1f
            canvas.drawRoundRect(summaryCardRect, 8f, 8f, borderPaint)

            boldPaint.color = Color.parseColor("#2E7D32")
            boldPaint.textSize = 12f
            boldPaint.isFakeBoldText = true
            boldPaint.isAntiAlias = true
            canvas.drawText("Household: $householdName", 50f, yOffset + 24f, boldPaint)

            val totalItems = items.size
            val purchasedItems = items.count { it.isPurchased }
            textPaint.color = Color.parseColor("#424242")
            textPaint.textSize = 11f
            textPaint.isAntiAlias = true
            canvas.drawText("Items Selected: $totalItems  |  Already Bought: $purchasedItems", 50f, yOffset + 42f, textPaint)

            val totalPrice = items.sumOf { it.price }
            val formattedTotal = NumberFormat.getNumberInstance(Locale.US).format(totalPrice.toLong())
            val budgetText = "Total Est. Budget: ₦$formattedTotal"
            val budgetWidth = boldPaint.measureText(budgetText)
            boldPaint.color = Color.parseColor("#B71C1C") // Highlighting budget
            boldPaint.textSize = 13f
            canvas.drawText(budgetText, (pageWidth - 50 - budgetWidth), yOffset + 32f, boldPaint)

            // Table Header
            yOffset += 75f
            val tableHeaderRect = RectF(36f, yOffset - 16f, (pageWidth - 36).toFloat(), yOffset + 12f)
            bgPaint.color = Color.parseColor("#33691E")
            canvas.drawRect(tableHeaderRect, bgPaint)

            titlePaint.color = Color.WHITE
            titlePaint.textSize = 11f
            titlePaint.isFakeBoldText = true
            canvas.drawText("ITEM & CATEGORY", 46f, yOffset, titlePaint)
            canvas.drawText("QTY", 280f, yOffset, titlePaint)
            canvas.drawText("EST. PRICE (₦)", 360f, yOffset, titlePaint)
            canvas.drawText("CHECK", 485f, yOffset, titlePaint)

            yOffset += 24f

            // Table Rows
            val maxItemsPerPage = 26
            val itemsToDraw = items.take(maxItemsPerPage)

            itemsToDraw.forEachIndexed { index, item ->
                // Alternating row background
                if (index % 2 == 0) {
                    val rowRect = RectF(36f, yOffset - 14f, (pageWidth - 36).toFloat(), yOffset + 10f)
                    bgPaint.color = Color.parseColor("#FAFAFA")
                    canvas.drawRect(rowRect, bgPaint)
                }

                // Row bottom line
                borderPaint.color = Color.parseColor("#EEEEEE")
                canvas.drawLine(36f, yOffset + 10f, (pageWidth - 36).toFloat(), yOffset + 10f, borderPaint)

                // Item Name and Category
                textPaint.color = Color.parseColor("#212121")
                textPaint.textSize = 11f
                textPaint.isFakeBoldText = true
                val displayName = if (item.itemName.length > 32) item.itemName.take(30) + "..." else item.itemName
                canvas.drawText(displayName, 46f, yOffset, textPaint)

                smallPaint.color = Color.parseColor("#757575")
                smallPaint.textSize = 9f
                canvas.drawText(item.category, 46f, yOffset + 8f, smallPaint)

                // Quantity
                textPaint.isFakeBoldText = false
                textPaint.textSize = 10f
                canvas.drawText(item.quantity.ifBlank { "1 portion" }, 280f, yOffset, textPaint)

                // Price
                val priceText = if (item.price > 0.0) {
                    "₦" + NumberFormat.getNumberInstance(Locale.US).format(item.price.toLong())
                } else {
                    "—"
                }
                boldPaint.textSize = 11f
                boldPaint.color = if (item.price > 0.0) Color.parseColor("#1B5E20") else Color.parseColor("#9E9E9E")
                canvas.drawText(priceText, 360f, yOffset, boldPaint)

                // Checkbox square
                borderPaint.color = Color.parseColor("#757575")
                borderPaint.style = Paint.Style.STROKE
                borderPaint.strokeWidth = 1.2f
                val checkRect = RectF(495f, yOffset - 9f, 509f, yOffset + 5f)
                canvas.drawRoundRect(checkRect, 2f, 2f, borderPaint)

                if (item.isPurchased) {
                    bgPaint.color = Color.parseColor("#2E7D32")
                    canvas.drawRoundRect(checkRect, 2f, 2f, bgPaint)
                    titlePaint.textSize = 10f
                    canvas.drawText("✓", 498f, yOffset + 3f, titlePaint)
                }

                yOffset += 24f
            }

            // Total Summary Block at bottom
            yOffset += 12f
            val grandTotalRect = RectF(260f, yOffset - 12f, (pageWidth - 36).toFloat(), yOffset + 30f)
            bgPaint.color = Color.parseColor("#F1F8E9")
            canvas.drawRoundRect(grandTotalRect, 6f, 6f, bgPaint)
            borderPaint.color = Color.parseColor("#A5D6A7")
            canvas.drawRoundRect(grandTotalRect, 6f, 6f, borderPaint)

            boldPaint.color = Color.parseColor("#1B5E20")
            boldPaint.textSize = 13f
            canvas.drawText("GRAND TOTAL:", 276f, yOffset + 14f, boldPaint)

            boldPaint.color = Color.parseColor("#B71C1C")
            boldPaint.textSize = 15f
            val grandFormatted = "₦$formattedTotal"
            val grandWidth = boldPaint.measureText(grandFormatted)
            canvas.drawText(grandFormatted, (pageWidth - 50 - grandWidth), yOffset + 14f, boldPaint)

            // Footer
            smallPaint.color = Color.parseColor("#9E9E9E")
            smallPaint.textSize = 9f
            val footerText = "Nigerian Smart Meal Planner • Empowering Nigerian families with smart nutrition & market budget planning"
            canvas.drawText(footerText, 36f, (pageHeight - 24).toFloat(), smallPaint)

            pdfDocument.finishPage(page)

            // Save PDF to cache dir
            val outputFile = File(context.cacheDir, "market_shopping_list.pdf")
            val outputStream = FileOutputStream(outputFile)
            pdfDocument.writeTo(outputStream)
            outputStream.flush()
            outputStream.close()
            pdfDocument.close()

            Result.success(outputFile)
        } catch (e: Exception) {
            Result.failure(e)
        }
    }

    fun shareOrOpenPdf(context: Context, file: File) {
        val uri = FileProvider.getUriForFile(
            context,
            "${context.packageName}.fileprovider",
            file
        )

        val intent = Intent(Intent.ACTION_SEND).apply {
            type = "application/pdf"
            putExtra(Intent.EXTRA_STREAM, uri)
            putExtra(Intent.EXTRA_SUBJECT, "Nigerian Market Shopping List")
            putExtra(Intent.EXTRA_TEXT, "Here is our Nigerian household market shopping list and budget estimate.")
            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
        }

        val chooser = Intent.createChooser(intent, "Share or Print Shopping List")
        chooser.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(chooser)
    }
}
