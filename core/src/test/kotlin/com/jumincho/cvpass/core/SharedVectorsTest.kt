package com.jumincho.cvpass.core

import com.jumincho.cvpass.core.business.BusinessNumber
import com.jumincho.cvpass.core.checkin.DuplicateCheckInRule
import com.jumincho.cvpass.core.checkin.RetentionPolicy
import com.jumincho.cvpass.core.pass.CertificateParser
import com.jumincho.cvpass.core.pass.PassPolicy
import com.jumincho.cvpass.core.pass.PassStatus
import com.jumincho.cvpass.core.pass.VaccinationRecord
import com.jumincho.cvpass.core.privacy.Masking
import com.jumincho.cvpass.core.venue.VenueTag
import com.jumincho.cvpass.core.venue.VenueTagCodec
import com.jumincho.cvpass.core.venue.VenueTagDecoding
import com.jumincho.cvpass.core.visitor.PersonName
import com.jumincho.cvpass.core.visitor.PhoneNumber
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonArray
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.boolean
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonArray
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.put
import org.junit.jupiter.api.DynamicTest
import org.junit.jupiter.api.DynamicTest.dynamicTest
import org.junit.jupiter.api.TestFactory
import java.time.Instant
import java.time.LocalDate
import kotlin.test.assertEquals

/**
 * Runs the rules in `:core` against the shared vectors in `spec/vectors/`. The web demo runs
 * its TypeScript port against the same files, so both stay in step: a vector that one side
 * fails is a bug on that side.
 */
class SharedVectorsTest {

    @TestFactory
    fun businessNumbers(): List<DynamicTest> {
        val vectors = load("business-number.json").jsonObject
        return vectors.cases("parse") { case ->
            val input = case.string("input")!!
            dynamicTest("parse \"$input\"") {
                val number = BusinessNumber.parse(input)
                assertEquals(case.string("problem"), BusinessNumber.problemWith(input)?.name)
                assertEquals(case.string("digits"), number?.digits)
                assertEquals(case.string("formatted"), number?.formatted)
            }
        } + vectors.cases("digitsOf") { case ->
            dynamicTest("digitsOf \"${case.string("input")}\"") {
                assertEquals(case.string("digits"), BusinessNumber.digitsOf(case.string("input")!!))
            }
        } + vectors.cases("problemWhileTyping") { case ->
            dynamicTest("problemWhileTyping \"${case.string("digits")}\"") {
                assertEquals(case.string("problem"), BusinessNumber.problemWhileTyping(case.string("digits")!!)?.name)
            }
        } + vectors.cases("formatPartial") { case ->
            dynamicTest("formatPartial \"${case.string("digits")}\"") {
                assertEquals(case.string("formatted"), BusinessNumber.formatPartial(case.string("digits")!!))
            }
        }
    }

    @TestFactory
    fun phoneNumbers(): List<DynamicTest> {
        val vectors = load("phone-number.json").jsonObject
        return vectors.cases("parse") { case ->
            dynamicTest("parse \"${case.string("input")}\"") {
                val phone = PhoneNumber.parse(case.string("input")!!)
                assertEquals(case.string("digits"), phone?.digits)
                assertEquals(case.string("formatted"), phone?.formatted)
            }
        } + vectors.cases("digitsOf") { case ->
            dynamicTest("digitsOf \"${case.string("input")}\"") {
                assertEquals(case.string("digits"), PhoneNumber.digitsOf(case.string("input")!!))
            }
        } + vectors.cases("formatPartial") { case ->
            dynamicTest("formatPartial \"${case.string("digits")}\"") {
                assertEquals(case.string("formatted"), PhoneNumber.formatPartial(case.string("digits")!!))
            }
        }
    }

    @TestFactory
    fun personNames(): List<DynamicTest> {
        val vectors = load("person-name.json").jsonObject
        return vectors.cases("normalize") { case ->
            dynamicTest("normalize \"${case.string("input")}\"") {
                assertEquals(case.string("name"), PersonName.normalize(case.string("input")!!))
            }
        } + vectors.cases("matches") { case ->
            dynamicTest("matches \"${case.string("a")}\" and \"${case.string("b")}\"") {
                assertEquals(
                    case.getValue("match").jsonPrimitive.boolean,
                    PersonName.matches(case.string("a")!!, case.string("b")!!),
                )
            }
        }
    }

    @TestFactory
    fun masking(): List<DynamicTest> {
        val vectors = load("masking.json").jsonObject
        return vectors.cases("name") { case ->
            dynamicTest("name \"${case.string("input")}\"") {
                assertEquals(case.string("masked"), Masking.name(case.string("input")!!))
            }
        } + vectors.cases("phone") { case ->
            dynamicTest("phone \"${case.string("input")}\"") {
                assertEquals(case.string("masked"), Masking.phone(PhoneNumber.parse(case.string("input")!!)!!))
            }
        }
    }

    @TestFactory
    fun venueTags(): List<DynamicTest> {
        val vectors = load("venue-tag.json").jsonObject
        return vectors.cases("normalizeName") { case ->
            dynamicTest("normalizeName \"${case.string("input")}\"") {
                assertEquals(case.string("name"), VenueTag.normalizeName(case.string("input")!!))
            }
        } + vectors.cases("encode") { case ->
            dynamicTest("encode \"${case.string("name")}\"") {
                val tag = VenueTag(BusinessNumber.parse(case.string("id")!!)!!, case.string("name")!!)
                assertEquals(case.string("payload"), VenueTagCodec.encode(tag).decodeToString())
            }
        } + vectors.cases("decode") { case ->
            val payload = case.string("payloadUtf8")?.encodeToByteArray() ?: hex(case.string("payloadHex")!!)
            val label = case.string("payloadUtf8")?.take(60) ?: "hex ${case.string("payloadHex")!!.take(24)}"
            dynamicTest("decode $label") {
                assertEquals(case.getValue("result"), VenueTagCodec.decode(payload).toJson())
            }
        }
    }

    @TestFactory
    fun certificates(): List<DynamicTest> = load("certificate.json").jsonArray.map { element ->
        val case = element.jsonObject
        dynamicTest(case.string("case")!!) {
            val today = LocalDate.parse(case.string("today"))
            val profileName = case.string("profileName")
            val certificate = CertificateParser.parse(case.string("text")!!, profileName, today)
            val parsed = buildJsonObject {
                put("holderName", certificate.holderName)
                put("highestDose", certificate.highestDose)
                put("booster", certificate.booster)
                put("seriesComplete", certificate.seriesComplete)
                put("lastDoseDate", certificate.lastDoseDate?.toString())
                put("vaccines", JsonArray(certificate.vaccines.sorted().map { JsonPrimitive(it.name) }))
                put("primarySeriesDoses", certificate.primarySeriesDoses)
                put("doses", certificate.doses)
            }
            assertEquals(case.getValue("parsed"), parsed)
            if (profileName != null) {
                assertEquals(case.getValue("status"), PassPolicy.evaluate(certificate, profileName, today).toJson())
            }
        }
    }

    @TestFactory
    fun passPolicy(): List<DynamicTest> = load("pass-policy.json").jsonArray.map { element ->
        val case = element.jsonObject
        val record = VaccinationRecord(
            doses = case.getValue("doses").jsonPrimitive.int,
            primarySeriesDoses = case.getValue("primarySeriesDoses").jsonPrimitive.int,
            lastDoseDate = LocalDate.parse(case.string("lastDoseDate")),
        )
        dynamicTest("$record on ${case.string("today")}") {
            assertEquals(case.getValue("status"), PassPolicy.evaluate(record, LocalDate.parse(case.string("today"))).toJson())
        }
    }

    @TestFactory
    fun checkInRules(): List<DynamicTest> {
        val vectors = load("check-in.json").jsonObject
        val window = vectors.getValue("duplicateWindowMinutes").jsonPrimitive.int.toLong()
        val retention = vectors.getValue("retentionDays").jsonPrimitive.int.toLong()
        return listOf(
            dynamicTest("duplicate window is $window minutes") {
                assertEquals(window, DuplicateCheckInRule.WINDOW.toMinutes())
            },
            dynamicTest("retention is $retention days") {
                assertEquals(retention, RetentionPolicy.RETENTION.toDays())
            },
        ) + vectors.cases("duplicate") { case ->
            dynamicTest("duplicate ${case.string("previous")} then ${case.string("now")}") {
                val previous = case.string("previous")?.let(Instant::parse)
                assertEquals(
                    case.getValue("duplicate").jsonPrimitive.boolean,
                    DuplicateCheckInRule.isDuplicate(previous, Instant.parse(case.string("now"))),
                )
            }
        } + vectors.cases("retention") { case ->
            dynamicTest("retention cutoff at ${case.string("now")}") {
                assertEquals(Instant.parse(case.string("cutoff")), RetentionPolicy.cutoff(Instant.parse(case.string("now"))))
            }
        }
    }

    private fun load(name: String): JsonElement {
        val resource = checkNotNull(javaClass.getResource("/vectors/$name")) { "Missing spec/vectors/$name" }
        return Json.parseToJsonElement(resource.readText())
    }

    private fun JsonObject.cases(key: String, test: (JsonObject) -> DynamicTest): List<DynamicTest> =
        getValue(key).jsonArray.map { test(it.jsonObject) }

    private fun JsonObject.string(key: String): String? = (get(key) as? JsonPrimitive)?.takeIf { it.isString }?.content

    private fun hex(text: String): ByteArray = text.chunked(2).map { it.toInt(16).toByte() }.toByteArray()

    private fun PassStatus.toJson(): JsonObject = when (this) {
        PassStatus.Valid -> buildJsonObject { put("type", "valid") }
        is PassStatus.NotYetValid -> buildJsonObject {
            put("type", "notYetValid")
            put("validFrom", validFrom.toString())
            put("daysRemaining", daysRemaining)
        }
        is PassStatus.Invalid -> buildJsonObject {
            put("type", "invalid")
            when (val reason = reason) {
                PassStatus.Reason.NameNotFound -> put("reason", "nameNotFound")
                is PassStatus.Reason.NameMismatch -> {
                    put("reason", "nameMismatch")
                    put("nameOnCertificate", reason.nameOnCertificate)
                }
                PassStatus.Reason.NoDoseFound -> put("reason", "noDoseFound")
                PassStatus.Reason.NoDoseDate -> put("reason", "noDoseDate")
                is PassStatus.Reason.IncompleteSeries -> {
                    put("reason", "incompleteSeries")
                    put("doses", reason.doses)
                    put("required", reason.required)
                }
            }
        }
    }

    private fun VenueTagDecoding.toJson(): JsonObject = when (this) {
        is VenueTagDecoding.Success -> buildJsonObject {
            put("type", "success")
            put("id", tag.businessNumber.digits)
            put("name", tag.name)
        }
        is VenueTagDecoding.UnsupportedVersion -> buildJsonObject {
            put("type", "unsupportedVersion")
            put("version", version)
        }
        is VenueTagDecoding.Malformed -> buildJsonObject {
            put("type", "malformed")
            put("reason", reason.name)
        }
    }
}
