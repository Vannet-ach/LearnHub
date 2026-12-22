--
-- PostgreSQL database dump
--

\restrict 8Ij0hqOeqmWmWaoyr3N7XDs20KCO2QV50u3X7Ixa6O2hn75ZNi5bmC5zqNfsvsA

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

-- Started on 2026-12-22 13:52:44

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- TOC entry 5139 (class 0 OID 68467)
-- Dependencies: 235
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5125 (class 0 OID 68037)
-- Dependencies: 221
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."User" VALUES (1, 'Phat Vannet', 'Net@gamil.com', '$2b$10$vkr0eowXQUCRpM4/2VFT7eFnsjMdNRdFfILir/7J3pzRCmu1I40O2', 'USER');
INSERT INTO public."User" VALUES (2, 'Phat SreyNoy', 'Noy@gamil.com', '$2b$10$takOr4bL66tP87v6hte7EucJPLtFbUruUrWejFpfsXMtX3FCHmM52', 'USER');
INSERT INTO public."User" VALUES (3, 'Phat SreyNeat', 'Neat@gamil.com', '$2b$10$vImioNmfT4TPILScd5k.A.nUzD7sj./vDfaiK9bdCRrY/h2BgPRPC', 'ADMIN');


--
-- TOC entry 5127 (class 0 OID 68052)
-- Dependencies: 223
-- Data for Name: Course; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Course" VALUES (2, 'Java', 'nothing ', 'http://localhost:3000/uploads/1797710737905_images__2_.jpg', 3, NULL, 50.50);
INSERT INTO public."Course" VALUES (1, 'C++ ', 'Nothing', 'http://localhost:3000/uploads/1797710623392_images__1_.jpg', 3, NULL, 50.30);


--
-- TOC entry 5129 (class 0 OID 68068)
-- Dependencies: 225
-- Data for Name: Lesson; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Lesson" VALUES (1, 'Arable', 'http://localhost:3000/uploads/1797710771948_Screen_Recording_2026-06-24_044945.mp4', 1, 1);
INSERT INTO public."Lesson" VALUES (2, 'Array', 'http://localhost:3000/uploads/1797782514089_Screen_Recording_2026-06-28_160645.mp4', 1, 2);


--
-- TOC entry 5135 (class 0 OID 68110)
-- Dependencies: 231
-- Data for Name: Quiz; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5137 (class 0 OID 68122)
-- Dependencies: 233
-- Data for Name: Answer; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5147 (class 0 OID 68528)
-- Dependencies: 243
-- Data for Name: Certificate; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Certificate" VALUES (1, 1, 1, 'LH-2026-B52797', '2026-12-20 15:19:21.847');
INSERT INTO public."Certificate" VALUES (2, 1, 2, 'LH-2026-70E063', '2026-12-20 16:02:35.658');


--
-- TOC entry 5131 (class 0 OID 68084)
-- Dependencies: 227
-- Data for Name: Enrollment; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Enrollment" VALUES (2, 1, 2, '2026-12-20 15:13:37.062');
INSERT INTO public."Enrollment" VALUES (3, 1, 1, '2026-12-20 15:13:42.489');
INSERT INTO public."Enrollment" VALUES (4, 3, 2, '2026-12-20 15:35:27.025');


--
-- TOC entry 5149 (class 0 OID 68543)
-- Dependencies: 245
-- Data for Name: Payment; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5133 (class 0 OID 68096)
-- Dependencies: 229
-- Data for Name: Progress; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Progress" VALUES (1, 1, 1, 'COMPLETED');
INSERT INTO public."Progress" VALUES (2, 1, 2, 'COMPLETED');


--
-- TOC entry 5141 (class 0 OID 68480)
-- Dependencies: 237
-- Data for Name: QuizAttempt; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5143 (class 0 OID 68498)
-- Dependencies: 239
-- Data for Name: QuizAttemptAnswer; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- TOC entry 5145 (class 0 OID 68511)
-- Dependencies: 241
-- Data for Name: Review; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public."Review" VALUES (1, 1, 1, 5, '', '2026-12-20 15:18:46.521');
INSERT INTO public."Review" VALUES (2, 1, 2, 5, 'fsgdf', '2026-12-20 15:21:28.461');


--
-- TOC entry 5123 (class 0 OID 68022)
-- Dependencies: 219
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO public._prisma_migrations VALUES ('79b39495-3b2f-4b80-b8a1-0efb71158123', '19b610a0b628583116a0e8c9c3e5243407e67e99e90146abc0dfe2220daa181b', '2026-12-20 02:36:07.854514+07', '20261219193607_init', NULL, NULL, '2026-12-20 02:36:07.795862+07', 1);
INSERT INTO public._prisma_migrations VALUES ('b7eb4bc2-9539-4385-b137-49e374b5f084', 'ae2d387567254d3ebb44d0385a3e2fde42f503377b0c9fcd8dc32f24aba8874d', '2026-12-20 03:22:05.449626+07', '20261219202205_add_6_new_tables', NULL, NULL, '2026-12-20 03:22:05.298549+07', 1);


--
-- TOC entry 5155 (class 0 OID 0)
-- Dependencies: 232
-- Name: Answer_answer_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Answer_answer_id_seq"', 1, false);


--
-- TOC entry 5156 (class 0 OID 0)
-- Dependencies: 234
-- Name: Category_category_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Category_category_id_seq"', 1, false);


--
-- TOC entry 5157 (class 0 OID 0)
-- Dependencies: 242
-- Name: Certificate_certificate_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Certificate_certificate_id_seq"', 2, true);


--
-- TOC entry 5158 (class 0 OID 0)
-- Dependencies: 222
-- Name: Course_course_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Course_course_id_seq"', 2, true);


--
-- TOC entry 5159 (class 0 OID 0)
-- Dependencies: 226
-- Name: Enrollment_enrollment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Enrollment_enrollment_id_seq"', 4, true);


--
-- TOC entry 5160 (class 0 OID 0)
-- Dependencies: 224
-- Name: Lesson_lesson_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Lesson_lesson_id_seq"', 2, true);


--
-- TOC entry 5161 (class 0 OID 0)
-- Dependencies: 244
-- Name: Payment_payment_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Payment_payment_id_seq"', 1, true);


--
-- TOC entry 5162 (class 0 OID 0)
-- Dependencies: 228
-- Name: Progress_progress_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Progress_progress_id_seq"', 2, true);


--
-- TOC entry 5163 (class 0 OID 0)
-- Dependencies: 238
-- Name: QuizAttemptAnswer_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."QuizAttemptAnswer_id_seq"', 1, false);


--
-- TOC entry 5164 (class 0 OID 0)
-- Dependencies: 236
-- Name: QuizAttempt_attempt_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."QuizAttempt_attempt_id_seq"', 1, false);


--
-- TOC entry 5165 (class 0 OID 0)
-- Dependencies: 230
-- Name: Quiz_quiz_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Quiz_quiz_id_seq"', 1, false);


--
-- TOC entry 5166 (class 0 OID 0)
-- Dependencies: 240
-- Name: Review_review_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."Review_review_id_seq"', 4, true);


--
-- TOC entry 5167 (class 0 OID 0)
-- Dependencies: 220
-- Name: User_user_id_seq; Type: SEQUENCE SET; Schema: public; Owner: postgres
--

SELECT pg_catalog.setval('public."User_user_id_seq"', 3, true);


-- Completed on 2026-12-22 13:52:45

--
-- PostgreSQL database dump complete
--

\unrestrict 8Ij0hqOeqmWmWaoyr3N7XDs20KCO2QV50u3X7Ixa6O2hn75ZNi5bmC5zqNfsvsA

