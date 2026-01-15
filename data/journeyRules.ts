export const journeyRules = {
  "version": "2025-11-10 v2",
  "notes": [
    "Nurse interventions: every 30 days starting Day 15 (15,45,75,...) for both 6m and 12m programs.",
    "BP monitoring: ALWAYS the next day after each glucose monitoring day."
  ],
  "glucose_rules_global": {
    "first_month_days": [
      8,
      11,
      15,
      18,
      21,
      25,
      28,
      32,
      35,
      39,
      42,
      46,
      49,
      53,
      56,
      60
    ],
    "controlled_followup_days": [
      65,
      95,
      125,
      155,
      185,
      215,
      245,
      275,
      305,
      335
    ],
    "uncontrolled_followup_days": [
      70,
      100,
      130,
      160,
      190,
      220,
      250,
      280,
      310,
      340
    ],
    "bp_rule": "bp_day = glucose_day + 1 (same branch: first_month, controlled, uncontrolled)"
  },
  "stages": {
    "stage_1_2": {
      "program_6m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              85,
              90
            ]
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              85,
              90
            ]
          },
          {
            "test": 3,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 4,
            "days": [
              265,
              270
            ]
          },
          {
            "test": 5,
            "days": [
              355,
              360
            ]
          }
        ]
      },
      "program_12m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165,
          195,
          225,
          255,
          285,
          315,
          345
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156,
            186,
            216,
            246,
            276,
            306,
            336
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161,
            191,
            221,
            251,
            281,
            311,
            341
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155,
            185,
            215,
            245,
            275,
            305,
            335
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160,
            190,
            220,
            250,
            280,
            310,
            340
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              120,
              125
            ]
          },
          {
            "consult": 3,
            "days": [
              240,
              245
            ]
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              85,
              90
            ]
          },
          {
            "test": 3,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 4,
            "days": [
              265,
              270
            ]
          },
          {
            "test": 5,
            "days": [
              355,
              360
            ]
          }
        ]
      }
    },
    "stage_3": {
      "program_6m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              85,
              90
            ]
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              55,
              60
            ]
          },
          {
            "test": 3,
            "days": [
              115,
              120
            ]
          },
          {
            "test": 4,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 5,
            "days": [
              235,
              240
            ]
          },
          {
            "test": 6,
            "days": [
              295,
              300
            ]
          },
          {
            "test": 7,
            "days": [
              355,
              360
            ]
          }
        ]
      },
      "program_12m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165,
          195,
          225,
          255,
          285,
          315,
          345
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156,
            186,
            216,
            246,
            276,
            306,
            336
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161,
            191,
            221,
            251,
            281,
            311,
            341
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155,
            185,
            215,
            245,
            275,
            305,
            335
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160,
            190,
            220,
            250,
            280,
            310,
            340
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              85,
              90
            ]
          },
          {
            "consult": 3,
            "days": [
              175,
              180
            ]
          },
          {
            "consult": 4,
            "days": [
              265,
              270
            ]
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              55,
              60
            ]
          },
          {
            "test": 3,
            "days": [
              115,
              120
            ]
          },
          {
            "test": 4,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 5,
            "days": [
              235,
              240
            ]
          },
          {
            "test": 6,
            "days": [
              295,
              300
            ]
          },
          {
            "test": 7,
            "days": [
              355,
              360
            ]
          }
        ]
      }
    },
    "stage_4_plus": {
      "program_6m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              60,
              65
            ]
          },
          {
            "consult": 3,
            "days": [
              120,
              125
            ]
          },
          {
            "consult": 4,
            "days": [
              180,
              185
            ],
            "optional": true
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              55,
              60
            ]
          },
          {
            "test": 3,
            "days": [
              115,
              120
            ]
          },
          {
            "test": 4,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 5,
            "days": [
              235,
              240
            ]
          },
          {
            "test": 6,
            "days": [
              295,
              300
            ]
          },
          {
            "test": 7,
            "days": [
              355,
              360
            ]
          }
        ]
      },
      "program_12m": {
        "nurse_intervention_days": [
          15,
          45,
          75,
          105,
          135,
          165,
          195,
          225,
          255,
          285,
          315,
          345
        ],
        "bp_monitoring_days": {
          "first_month_bp_days": [
            9,
            12,
            16,
            19,
            22,
            26,
            29,
            33,
            36,
            40,
            43,
            47,
            50,
            54,
            57,
            61
          ],
          "controlled_followup_bp_days": [
            66,
            96,
            126,
            156,
            186,
            216,
            246,
            276,
            306,
            336
          ],
          "uncontrolled_followup_bp_days": [
            71,
            101,
            131,
            161,
            191,
            221,
            251,
            281,
            311,
            341
          ]
        },
        "glucose_monitoring_days": {
          "first_month_days": [
            8,
            11,
            15,
            18,
            21,
            25,
            28,
            32,
            35,
            39,
            42,
            46,
            49,
            53,
            56,
            60
          ],
          "controlled_followup_days": [
            65,
            95,
            125,
            155,
            185,
            215,
            245,
            275,
            305,
            335
          ],
          "uncontrolled_followup_days": [
            70,
            100,
            130,
            160,
            190,
            220,
            250,
            280,
            310,
            340
          ]
        },
        "doctor_consultations": [
          {
            "consult": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "consult": 2,
            "days": [
              72,
              77
            ]
          },
          {
            "consult": 3,
            "days": [
              150,
              155
            ]
          },
          {
            "consult": 4,
            "days": [
              225,
              230
            ]
          },
          {
            "consult": 5,
            "days": [
              300,
              305
            ]
          }
        ],
        "lab_tests": [
          {
            "test": 1,
            "days": [
              0,
              0
            ]
          },
          {
            "test": 2,
            "days": [
              55,
              60
            ]
          },
          {
            "test": 3,
            "days": [
              115,
              120
            ]
          },
          {
            "test": 4,
            "days": [
              175,
              180
            ]
          },
          {
            "test": 5,
            "days": [
              235,
              240
            ]
          },
          {
            "test": 6,
            "days": [
              295,
              300
            ]
          },
          {
            "test": 7,
            "days": [
              355,
              360
            ]
          }
        ]
      }
    }
  }
}
