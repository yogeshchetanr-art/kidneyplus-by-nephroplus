import { FoodDataItem } from '../types';

const tsvData = `Food Code	Food Item	Scientific Name	Consumption/Day	Household Unit	Grams per Unit (assumed)	Household Measure (approx)	Protein (PROTCNT) [gms]	Phosphorous (P) [mgs]	Potassium (K) [mgs]	Sodium (NA) [mgs]	Energy (Kcal)
DRC-14A	Alu Parathas	Alu Parathas	113.6	paratha	100	≈ 1.0 paratha	4.8479	140.99825	443.524399	3.962626	209.457653
DRC-15A	Poories	Poories	24.538461	poori	25	≈ 1.0 poori	1.673345	49.73446	50.364922	0.346505	81.09717
DRC-16A	Methi Parathas	Methi Parathas	65.083333	paratha	100	≈ 0.5 parathas	4.682913	133.553183	151.873166	5.659129	171.770405
DRC-17A	Gobi Parathas	Gobi Parathas	98.90909	paratha	100	≈ 1.0 paratha	5.538934	158.578477	257.51824	10.831161	194.324928
DRC-18	Roti (Made of 20 gms Wheat flour)	Roti (Made of 20 gms Wheat flour)	28.1	chapati	40	≈ 0.5 chapatis	2.209193	65.835	64.999	0.42636	67.000008
DRC-19	Roti (Made of 25 gms Wheat flour)	Roti (Made of 25 gms Wheat flour)	35.875	chapati	40	≈ 1.0 chapati	2.74822	81.9	80.86	0.5304	83.349292
DRC-20	Roti (Made of 30 gms Wheat flour)	Roti (Made of 30 gms Wheat flour)	42.5	chapati	40	≈ 1.0 chapati	3.31898	98.91	97.654	0.64056	100.660299
DRC-21A	Namak Ajwain Parathas	Namak Ajwain Parathas	53.3	paratha	100	≈ 0.5 parathas	3.737636	111.0396	112.9108	0.782592	162.559343
DRC-22A	Palak Parathas	Palak Parathas	58.6	paratha	100	≈ 0.5 parathas	3.90174	111.3473	202.0724	7.717796	165.991877
DRC-23A	Mooli Parathas	Mooli Parathas	87.666666	paratha	100	≈ 1.0 paratha	4.571173	139.338499	332.742664	20.981973	193.572952
DRC-24A	Makki Ke Roti	Makki Ke Roti	49.375	chapati	40	≈ 1.0 chapati	2.68767	84.687	92.376	1.417774	108.157895
DRC-3	Ragi Mudde	Ragi Mudde	229	mudde ball	150	≈ 1.5 mudde balls	5.37	157.500001	332.249999	3.5625	240.789449
DRC-8A	Homemade Dosa Thin 8 inches Dia (Rice to Dal 6:1)	Homemade Dosa Thin 8 inches Dia (Rice to Dal 6:1)	28.59	dosa (8")	80	≈ 0.5 dosa (8")s	2.114234	35.364536	59.978761	1.174025	82.875764
DRC-9	Idli Homemade (Rice to Dal 5:1)	Idli Homemade (Rice to Dal 5:1)	35.7931	idli	35	≈ 1.0 idli	1.464233	24.897497	44.164047	0.855752	47.84299
DRC-11A	Homemade Dosa Thin 10 inches Dia (Rice to Dal 4:1)	Homemade Dosa Thin 10 inches Dia (Rice to Dal 4:1)	41.4545	dosa (10")	100	≈ 0.5 dosa (10")s	3.194953	55.003349	101.858752	1.964498	111.700459
DRC-12A	Neer Dosa Thin 8 inches Dia	Neer Dosa Thin 8 inches Dia	39.4666	neer dosa	50	≈ 1.0 neer dosa	1.32331	15.999973	17.99997	0.389999	66.649654
DRC-13	Puttu (Kerala Dish)	Puttu (Kerala Dish)	111.6667	puttu portion	100	≈ 1.0 puttu portion	4.020571	51.963723	85.181435	2.284664	217.889974
DRC-25A	Plain Akki Roti (Rice flour Roti)	Plain Akki Roti (Rice flour Roti)	30.25	chapati	40	≈ 1.0 chapati	1.6674	20.16	22.68	0.4914	74.906699
DRC-26A	Masala Akki Roti (Carrot Onion)	Masala Akki Roti (Carrot Onion)	69	chapati	40	≈ 1.5 chapatis	3.459804	47.276929	104.251143	6.778214	193.473069
DRC-32A	Masala Ragi Roti (Carrot Onion)	Masala Ragi Roti (Carrot Onion)	65.5	chapati	40	≈ 1.5 chapatis	3.447743	100.337617	254.189333	8.855316	180.55638
DRC-33A	Wheat Flour Dosa	Wheat Flour Dosa	48	dosa (8")	80	≈ 0.5 dosa (8")s	3.021333	87.45	92.066667	5.276	111.100638
DRC-38A	Set Dosa	Set Dosa	71	dosa	80	≈ 1.0 dosa	3.992248	72.220313	123.549099	2.313765	151.357724
DRC-39A	Ragi Dosa (Fermented)	Ragi Dosa (Fermented)	45	dosa (8")	80	≈ 0.5 dosa (8")s	3.807091	76.300653	203.896709	2.945951	109.99994
DF12	White Bread HARVEST GOLD	White Bread HARVEST GOLD	26	bread slice	25	≈ 1.0 bread slice	2.08	127.92	127.92	328.218498	64.35
DF13	Sandwich Bread HARVEST GOLD	Sandwich Bread HARVEST GOLD	26.5	bread slice	25	≈ 1.0 bread slice	1.855	132.765	132.765	313.457648	61.745
DRC-27	Butter Toast	Butter Toast	25.25	bread slice	25	≈ 1.0 bread slice	1.95	182.47	182.47	315.33304	108.8425
DRC-28A	Sandwich 1 (Cucumber Butter)	Sandwich 1 (Cucumber Butter)	87.5	sandwich	120	≈ 0.5 sandwichs	3.596232	10.2237	67.7447	328.218498	187.022823
DRC-29A	Sandwich 2 (Tomato Butter)	Sandwich 2 (Tomato Butter)	105.5	sandwich	120	≈ 1.0 sandwich	3.739372	8.9439	96.4597	313.457648	176.169617
DRC-30A	Sandwich 3 (Cucumber Tomato Butter)	Sandwich 3 (Cucumber Tomato Butter)	113	sandwich	120	≈ 1.0 sandwich	3.70416	12.7435	112.871	315.33304	181.548349
DRC-35A	Methi Thepla	Methi Thepla	36.615385	thepla	40	≈ 1.0 thepla	3.067451	81.324558	110.858555	4.854119	118.733619
DRC-1	Rice Cooked (Basmati Rice)	Rice Cooked (Basmati Rice)	177	katori (bowl)	150	≈ 1.0 katori (bowl)	4.412497	53.350078	60.018838	1.300408	198.228107
DRC-37	Rice Cooked (Ponni Boiled Rice)	Rice Cooked (Ponni Boiled Rice)	187	katori (bowl)	150	≈ 1.0 katori (bowl)	4.060228	72.782573	73.822323	1.642806	182.951409
DRC-40	Rice Cooked (Sona Masuri Rice)	Rice Cooked (Sona Masuri Rice)	181	katori (bowl)	150	≈ 1.0 katori (bowl)	4.349535	52.58883	59.162433	1.281853	195.399585
DRC-2A	Vegetable Pulao	Vegetable Pulao	203	katori (bowl)	150	≈ 1.5 katori (bowl)s	5.58332	74.201758	208.933491	12.889006	224.382059
DRC-4A	Lemon Rice	Lemon Rice	190	katori (bowl)	150	≈ 1.5 katori (bowl)s	8.476181	128.979349	251.255284	5.128094	319.005349
DRC-5A	Curd Rice	Curd Rice	342	katori (bowl)	150	≈ 2.5 katori (bowl)s	8.522561	153.030359	252.447741	51.16886	277.863977
DRC-6A	Pongal	Pongal	286	katori (bowl)	150	≈ 2.0 katori (bowl)s	9.399556	149.226712	375.972222	5.352356	308.97839
DRC-7A	Vegetable Upma	Vegetable Upma	252	katori (bowl)	150	≈ 1.5 katori (bowl)s	7.875779	94.766729	308.638303	10.372486	273.26975
DRC-10A	Tomato Rice	Tomato Rice	204	katori (bowl)	150	≈ 1.5 katori (bowl)s	4.62621	66.43619	229.135158	10.66533	209.297197
DRC-31A	Carrot Rice	Carrot Rice	189	katori (bowl)	150	≈ 1.5 katori (bowl)s	7.224969	120.021432	277.524973	24.221178	367.479523
DRC-34A	Thengai Saadam (Coconut Rice)	Thengai Saadam (Coconut Rice)	187	katori (bowl)	150	≈ 1.0 katori (bowl)	7.245915	121.509109	256.718587	6.594553	414.689777
DRC-41A	Vangi Bhath	Vangi Bhath	226	katori (bowl)	150	≈ 1.5 katori (bowl)s	7.188563	110.393194	391.616319	7.317369	287.771495
DRC-36A	Kanda Poha (Rice flakes with onion)	Kanda Poha (Rice flakes with onion)	210	katori (bowl)	150	≈ 1.5 katori (bowl)s	11.84337	248.313536	425.533811	10.207222	454.471771
DRL-1A	Masoor Whole Medium consistency	Masoor Whole Medium consistency	192	katori (bowl)	150	≈ 1.5 katori (bowl)s	5.297791	71.071557	258.179336	7.193514	104.320812
DRL-2A	Masoor Dal Medium consistency	Masoor Dal Medium consistency	183	katori (bowl)	150	≈ 1.0 katori (bowl)	5.649153	76.604484	247.271401	6.065099	101.415251
DRL-3A	Arhar Dal Medium consistency	Arhar Dal Medium consistency	190	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.466899	102.379592	467.009484	9.073824	129.217866
DRL-4A	Moong Dal Medium consistency	Moong Dal Medium consistency	196	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.255722	111.775323	400.838244	7.409978	112.668652
DRL-5A	Chana Dal Medium consistency	Chana Dal Medium consistency	193	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.777764	107.45158	387.137227	11.309086	142.444408
DRL-6A	Whole Moong Dal Medium consistency	Whole Moong Dal Medium consistency	208	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.470751	104.779848	390.657679	6.817853	107.264208
DRL-7A	Cowpea white Medium consistency	Cowpea white Medium consistency	196	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.811433	123.847886	465.026286	8.739377	135.263857
DRL-8A	Rajmah Brown Medium consistency	Rajmah Brown Medium consistency	188	katori (bowl)	150	≈ 1.5 katori (bowl)s	5.561568	113.152186	446.387552	7.505105	114.091919
DRL-9A	Kala Chana Medium consistency	Kala Chana Medium consistency	194	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.839664	103.982541	427.660739	14.339516	141.660841
DRSN-3A	Alu Pakora	Alu Pakora	19.2	katori (bowl)	100	≈ 0.0 katori (bowl)s	1.605659	26.00514	112.106311	1.784535	46.505315
DRSN-6A	Plain Bread Pakora	Plain Bread Pakora	28.3125	bread slice	25	≈ 1.0 bread slice	2.617395	27.1575	83.191062	58.677846	96.796381
DRSN-7A	Alu Stuffed Bread Pakora	Alu Stuffed Bread Pakora	81	bread slice	25	≈ 3.0 bread slices	5.067204	58.007757	275.663471	114.367109	234.124451
DRSN-8A	Alu Stuffed Bread Roll	Alu Stuffed Bread Roll	50.176471	bread slice	25	≈ 2.0 bread slices	1.733575	12.129606	129.39333	88.179233	113.388445
DRSN-12A	Sweet Sabudana Vada	Sweet Sabudana Vada	60	vada piece	50	≈ 1.0 vada piece	0.7549	14.1801	90.515	0.70635	179.507974
DRSN-13A	Besan Cheela	Besan Cheela	56.2	katori (bowl)	150	≈ 0.5 katori (bowl)s	4.73324	72.78364	237.7348	6.219312	94.322967
DRSN-1A	Mangalore Banana Buns	Mangalore Banana Buns	59.375	katori (bowl)	100	≈ 0.5 katori (bowl)s	3.813666	49.0733	101.94475	4.435137	222.573295
DRSN-2A	Mangalore Biscuit Rotti	Mangalore Biscuit Rotti	37.181818	katori (bowl)	150	≈ 0.0 katori (bowl)s	2.914038	34.622064	69.909454	1.108602	154.399499
DRSN-4A	Maddur Vada	Maddur Vada	35.545454	vada piece	50	≈ 0.5 vada pieces	2.506538	30.282936	69.462726	1.479336	153.482816
DRSN-5A	Rava Paniyaram	Rava Paniyaram	15.5	paniyaram piece	20	≈ 1.0 paniyaram piece	0.793219	11.633931	28.621353	1.941775	28.689177
DRSN-9A	Medu Vada	Medu Vada	24.6	vada piece	50	≈ 0.5 vada pieces	2.95953	48.047745	149.83575	2.454425	70.751075
DRSN-10A	Masala Vada	Masala Vada	23.296296	vada piece	50	≈ 0.5 vada pieces	2.554263	39.42177	124.906665	2.908285	71.328276
DRV-1A	Palak Alu	Palak Alu	120	katori (bowl)	100	≈ 1.0 katori (bowl)	3.670733	67.645122	1027.653061	55.524979	97.901473
DRV-2A	Mixed Vegetable	Mixed Vegetable	98	katori (bowl)	150	≈ 0.5 katori (bowl)s	2.526657	49.414793	385.383634	25.090478	65.295494
DRV-3A	Alu Bhujia	Alu Bhujia	92	katori (bowl)	100	≈ 1.0 katori (bowl)	2.268096	63.76604	763.850788	6.561108	145.468473
DRV-4A	Capsicum Alu	Capsicum Alu	94	katori (bowl)	100	≈ 1.0 katori (bowl)	1.673094	41.55015	408.529449	4.062826	75.445949
DRV-5A	Methi Alu	Methi Alu	93	katori (bowl)	100	≈ 1.0 katori (bowl)	3.395229	64.063817	488.246317	30.315947	97.843714
DRV-6A	Lauki Alu	Lauki Alu	144	katori (bowl)	100	≈ 1.5 katori (bowl)s	1.696543	54.46649	377.280576	7.550895	80.439752
DRV-7A	Baingan Bharta	Baingan Bharta	134	katori (bowl)	100	≈ 1.5 katori (bowl)s	2.477575	41.62227	332.966278	13.431474	94.255922
DRV-8A	Alu Matar Curry	Alu Matar Curry	132	katori (bowl)	150	≈ 1.0 katori (bowl)	2.926715	68.681805	424.426176	6.613345	80.791912
DRV-9A	Cabbage Alu	Cabbage Alu	100	katori (bowl)	100	≈ 1.0 katori (bowl)	1.95135	67.414655	496.775905	23.07168	73.377512
DRV-10A	Cauliflower Alu	Cauliflower Alu	114	katori (bowl)	100	≈ 1.0 katori (bowl)	2.477956	57.749693	420.639527	7.251023	93.474699
DRV-11A	French Beans Alu	French Beans Alu	92	katori (bowl)	100	≈ 1.0 katori (bowl)	2.156797	54.587308	478.348602	10.334838	66.494769
DRV-12A	Baingan Alu	Baingan Alu	120	katori (bowl)	100	≈ 1.0 katori (bowl)	2.296783	53.219071	398.840824	8.183919	96.147026
DRV-13A	Parwar Alu	Parwar Alu	114	katori (bowl)	100	≈ 1.0 katori (bowl)	2.294471	55.930506	270.903589	2.620029	91.515058
DRV-14A	Kundru	Kundru	97	katori (bowl)	100	≈ 1.0 katori (bowl)	1.873087	49.803806	345.019332	9.759142	48.312722
DRV-15A	Bhindi with Onion	Bhindi with Onion	93	katori (bowl)	100	≈ 1.0 katori (bowl)	2.735018	71.313119	358.207662	13.176119	90.686951
DRV-16A	Kerala with Onion	Kerala with Onion	85	katori (bowl)	150	≈ 0.5 katori (bowl)s	1.954286	53.842375	312.437052	8.78856	75.394661
DRV-17A	Bhindi without Onion	Bhindi without Onion	90	katori (bowl)	100	≈ 1.0 katori (bowl)	2.443708	67.127034	322.146933	16.071026	70.268422
DRV-18A	Torai Tamator	Torai Tamator	140	katori (bowl)	100	≈ 1.5 katori (bowl)s	2.352735	75.874396	183.364792	28.006501	79.686912
DRV-19A	Tinda Tamator	Tinda Tamator	110	katori (bowl)	100	≈ 1.0 katori (bowl)	1.991582	51.676115	707.926781	6.472891	64.640234
DRV-20A	Jeera Alu	Jeera Alu	111	katori (bowl)	100	≈ 1.0 katori (bowl)	2.165622	59.944113	338.9353	6.905914	119.46055
DRV-21A	Kathal ke sabzi	Kathal ke sabzi	102	katori (bowl)	150	≈ 0.5 katori (bowl)s	2.181887	35.13094	414.819187	7.874903	77.382629
DRV-12A	Bharwa Baingan (Stuffed Brinjal)	Bharwa Baingan (Stuffed Brinjal)	130	katori (bowl)	100	≈ 1.5 katori (bowl)s	2.756654	67.320724	355.01912	10.350692	181.921389
DRV-42A	Bharwa Bhindi (Stuffed Ladies finger)	Bharwa Bhindi (Stuffed Ladies finger)	68.8	katori (bowl)	100	≈ 0.5 katori (bowl)s	2.708047	73.22672	224.927759	5.981401	164.873954
DRV-32A	Baigan Ka Chokha (Bihar Style)	Baigan Ka Chokha (Bihar Style)	75	katori (bowl)	100	≈ 1.0 katori (bowl)	1.311502	29.122763	381.100434	6.997716	38.290337
DRV-38A	Alu Potol Tarkari (Alu Parwal curry- Bengali Recipe)	Alu Potol Tarkari (Alu Parwal curry- Bengali Recipe)	100	katori (bowl)	150	≈ 0.5 katori (bowl)s	1.896598	48.156893	104.70346	1.998427	101.394267
DRV-39A	Potol Bhaja (Parwal Fry - Bengali Recipe)	Potol Bhaja (Parwal Fry - Bengali Recipe)	45.76923	katori (bowl)	100	≈ 0.5 katori (bowl)s	1.204984	29.310403	468.621771	16.833065	76.524566
DRV-40A	Alu Phulkopir Jhol (Bengali Recipe)	Alu Phulkopir Jhol (Bengali Recipe)	145	katori (bowl)	100	≈ 1.5 katori (bowl)s	2.115952	51.07043	195.446488	2.705756	126.441965
DRV-43A	Shorshe Posto diye Begun (Brinjal Bengali style)	Shorshe Posto diye Begun (Brinjal Bengali style)	85	katori (bowl)	100	≈ 1.0 katori (bowl)	1.821501	56.382629	194.291833	2.5839	181.003025
DRV-44A	Begun Bhajja (Brinjal fry Bengal style)	Begun Bhajja (Brinjal fry Bengal style)	67.5	katori (bowl)	100	≈ 0.5 katori (bowl)s	1.061817	24.834298	312.437052	8.78856	138.638087
DRV-22A	Beetroot Poriyal with coconut (Beetroot with coconut)	Beetroot Poriyal with coconut (Beetroot with coconut)	77	katori (bowl)	150	≈ 0.5 katori (bowl)s	2.186019	41.347075	271.802477	52.920043	80.63146
DRV-23A	Beans Poriyal with coconut (French beans with coconut)	Beans Poriyal with coconut (French beans with coconut)	69	katori (bowl)	100	≈ 0.5 katori (bowl)s	1.883783	41.330293	228.320756	6.305473	74.138357
DRV-25A	Alu Curry for Poori (South Indian Style)	Alu Curry for Poori (South Indian Style)	131	poori	25	≈ 5.0 pooris	1.583066	42.05959	389.988227	4.378109	80.199721
DRV-26A	Avial (Kerala Style) (Mixed vegetables in coconut)	Avial (Kerala Style) (Mixed vegetables in coconut)	129	katori (bowl)	150	≈ 1.0 katori (bowl)	2.229115	55.078017	351.415903	18.022851	100.047677
DRV-28A	Cabbage Thoran (Kerala Style) (Cabbage with coconut)	Cabbage Thoran (Kerala Style) (Cabbage with coconut)	63	katori (bowl)	100	≈ 0.5 katori (bowl)s	1.211227	25.955414	167.854343	9.336777	61.496353
DRV-33A	Cheera Thoran (Spinach with coconut)	Cheera Thoran (Spinach with coconut)	82	katori (bowl)	100	≈ 1.0 katori (bowl)	4.711403	79.362131	1057.654712	67.007874	126.201979
DRV-34A	Vazhakkai Poriyal (Raw Banana with coconut)	Vazhakkai Poriyal (Raw Banana with coconut)	81	katori (bowl)	100	≈ 1.0 katori (bowl)	1.575026	36.111153	300.528263	12.357737	121.27952
DRV-35A	Chow Chow Poriyal (Cho cho marrow with coconut)	Chow Chow Poriyal (Cho cho marrow with coconut)	88	katori (bowl)	150	≈ 0.5 katori (bowl)s	1.621025	37.033254	174.99246	3.698963	90.04079
DRV-36A	Pappalikkai Poriyal (Raw Papaya with coconut)	Pappalikkai Poriyal (Raw Papaya with coconut)	86	katori (bowl)	100	≈ 1.0 katori (bowl)	1.154718	33.266649	186.700374	7.015959	78.199637
DRV-37A	Pudalangai Kootu (Snake gourd with Bengal gram dal)	Pudalangai Kootu (Snake gourd with Bengal gram dal)	106	katori (bowl)	150	≈ 0.5 katori (bowl)s	3.384004	64.637883	253.641128	8.311953	117.29421
DRV-45A	Suvarna Gadde Palya (Yam Mangalore style)	Suvarna Gadde Palya (Yam Mangalore style)	100	katori (bowl)	150	≈ 0.5 katori (bowl)s	2.76076	53.445792	439.947361	11.350307	137.6147
DRV-46A	Badanekayi Palya (Brinjal in coconut and peanut paste Karnataka style)	Badanekayi Palya (Brinjal in coconut and peanut paste Karnataka style)	132	katori (bowl)	100	≈ 1.5 katori (bowl)s	2.996977	58.927217	257.470452	5.594248	110.894062
DRV-47A	White Vegetable Kurma	White Vegetable Kurma	135	katori (bowl)	150	≈ 1.0 katori (bowl)	2.635992	55.772294	247.545098	10.153759	101.884782
DRL-13A	Kadale Manoli (Tindora) sukka (Mangalore Style)	Kadale Manoli (Tindora) sukka (Mangalore Style)	98	katori (bowl)	150	≈ 0.5 katori (bowl)s	5.074011	83.879007	341.278918	8.084724	133.680007
DRL-10A	Rasam (Chennai Style)	Rasam (Chennai Style)	182	katori (bowl)	150	≈ 1.0 katori (bowl)	3.198382	55.701366	297.062795	8.033116	78.647562
DRL-11A	Sambar (Chennai Style)	Sambar (Chennai Style)	195	katori (bowl)	150	≈ 1.5 katori (bowl)s	6.176414	105.672224	527.158244	13.571951	124.357019
DRL-12A	Kadala Curry without coconut (Kerala Style)	Kadala Curry without coconut (Kerala Style)	190	katori (bowl)	150	≈ 1.5 katori (bowl)s	8.193366	125.265222	517.403334	16.618318	162.09815
DRL-14A	Moolangi Sambar (Radish Sambar Mangalore style)	Moolangi Sambar (Radish Sambar Mangalore style)	169	katori (bowl)	150	≈ 1.0 katori (bowl)	3.665117	71.631835	404.897009	19.311331	112.808871
DRL-15A	Bood Kumbalakai Sambar (Ash Gourd Sambar Udupi style)	Bood Kumbalakai Sambar (Ash Gourd Sambar Udupi style)	177	katori (bowl)	150	≈ 1.0 katori (bowl)	3.313429	68.336654	467.300624	4.611069	117.106836
DRL-16A	Bendekayi Sambar (Ladies finger sambar Udupi style)	Bendekayi Sambar (Ladies finger sambar Udupi style)	192	katori (bowl)	150	≈ 1.5 katori (bowl)s	4.998659	91.724815	402.106007	7.854856	105.55108
DRV-24A	Kaippakka Theeyal (Kerala Style) (Bittergourd curry with roasted coconut)	Kaippakka Theeyal (Kerala Style) (Bittergourd curry with roasted coconut)	187	katori (bowl)	150	≈ 1.0 katori (bowl)	2.337079	54.048028	284.971888	8.728827	175.224565
DRV-27A	Vendakkai Puli Curry (Kerala Style) (Ladies finger curry in tamarind pulp)	Vendakkai Puli Curry (Kerala Style) (Ladies finger curry in tamarind pulp)	181	katori (bowl)	150	≈ 1.0 katori (bowl)	2.485349	62.092551	324.033311	10.57244	81.439987
DRV-29A	Mor Curry (Kerala Style) (Ash gourd curry in coconut and curd)	Mor Curry (Kerala Style) (Ash gourd curry in coconut and curd)	177	katori (bowl)	150	≈ 1.0 katori (bowl)	2.933419	73.041709	294.118618	16.058306	133.103402
DRV-31A	Mangalore Cucumber Sambar	Mangalore Cucumber Sambar	178	katori (bowl)	150	≈ 1.0 katori (bowl)	1.695874	37.273848	216.30761	7.101	121.747664
FR-001	Apple (fresh)	Malus domestica	150	fruit	150	≈ 1 fruit	0.45	21	160	2	78
FR-001	Banana (medium)	Musa paradisiaca	100	banana	100	≈ 1 medium banana	1.1	26	358	1	89
FR-002	Pear (fresh)	Pyrus communis	160	fruit	160	≈ 1 fruit	0.64	19	186	2	91.2
FR-003	Grapes (green)	Vitis vinifera	150	katori (bowl)	150	≈ 1 bowl	1.05	30	287	3	10.3.5
FR-004	Pineapple (fresh)	Ananas comosus	150	katori (bowl)	150	≈ 1 bowl	0.75	12	164	2	75
FR-005	Watermelon (fresh)	Citrullus lanatus	150	katori (bowl)	150	≈ 1 bowl	0.9	17	168	2	45
FR-006	Papaya (ripe)	Carica papaya	150	katori (bowl)	150	≈ 1 bowl	0.75	15	273	12	64.5
FR-007	Orange (segments)	Citrus sinensis	130	fruit	130	≈ 1 fruit	1.17	16	235	0	61.1
FR-008	Sweet lime (mosambi)	Citrus limetta	140	fruit	140	≈ 1 fruit	1.12	17	200	1	65.8
FR-009	Strawberries	Fragaria × ananassa	150	katori (bowl)	150	≈ 1 bowl	1.05	36	230	2	48
FR-010	Blueberries	Vaccinium corymbosum	100	katori (bowl)	100	≈ 2/3 bowl	0.7	12	77	1	57
FR-011	Peach	Prunus persica	150	fruit	150	≈ 1 fruit	1.35	30	285	1	58.5
FR-012	Plum	Prunus domestica	100	fruit	100	≈ 1 fruit (large)	0.7	16	157	0	46
FR-013	Musk melon (cantaloupe)	Cucumis melo	150	katori (bowl)	150	≈ 1 bowl	1.2	23	400	24	51
FR-014	Pomegranate arils	Punica granatum	100	katori (bowl)	100	≈ 2/3 bowl	1.7	36	236	3	83
FR-015	Jamun (Java plum)	Syzygium cumini	100	katori (bowl)	100	≈ 2/3 bowl	0.7	15	79	1	60
FR-016	Ber (Indian jujube)	Ziziphus mauritiana	100	katori (bowl)	100	≈ 2/3 bowl	0.8	23	250	3	74
FR-017	Custard apple (pulp)	Annona reticulata	120	katori (bowl)	120	≈ 3/4 bowl	1.2	24	240	4	96
FR-018	Sapota (chikoo)	Manilkara zapota	120	katori (bowl)	120	≈ 3/4 bowl	0.5	24	231	12	96
FR-019	Grapefruit (segments)	Citrus × paradisi	150	katori (bowl)	150	≈ 1 bowl	1.2	24	300	0	67.5
FR-020	Tender coconut water*	—	200	glass	200	≈ 1 glass	0.8	10	300	252	76
BR-001	Oatmeal porridge (water, no salt)	Avena sativa	234	cup	234	≈ 1 cup cooked	5.9	180	143	115	166
BR-002	Egg, hard-boiled (whole)	Gallus gallus domesticus	50	egg	50	≈ 1 egg (large)	6.29	86	63	62	78
BR-003	Egg white omelette (plain)	—	34	egg whites	17	≈ 2 whites	7	10	108	110	34
BR-004	Oats porridge (thicker, 1 cup = 240 g)*	Avena sativa	240	cup	240	≈ 1 cup cooked	6.1	185	146	118	170
BR-005	Vegetable omelette (1 egg + veg, no cheese)**	—	100	omelette	100	≈ 1 small omelette	11	172	117	124	154
BR-006	Curd (dahi), plain (no salt)	Fermented cow’s milk	150	katori (bowl)	150	≈ 1 bowl	6	143	232	54	98
BR-PO-001	Poha (veg, low salt)	—	150	katori (bowl)	150	≈ 1 bowl	3.8	90	105	7.5	180
BR-OT-002	Oatmeal porridge (water, no salt)	Avena sativa	234	cup	234	≈ 1 cup cooked	5.9	180	143	115	166
BR-MC-003	Moong dal chilla (plain)	Vigna radiata	85	chilla	85	≈ 1 medium	7.9	120	190	30	145
BR-BC-004	Besan chilla (plain)	Cicer arietinum	100	chilla	100	≈ 1 large	11.5	171	373	38	200
BR-DH-005	Dhokla (khaman, steamed)	—	55	piece	55	≈ 1 piece	5.7	30	241	120	150
BR-DH-006	Dhokla (green peas, steamed)	—	90	serving	90	≈ 1 small serving	4.3	74	108	11	190
BR-SV-007	Seviyan upma (vermicelli, low salt)	Triticum durum	150	katori (bowl)	150	≈ 1 bowl	5	110	90	10	220
BR-ID-008	Idiyappam (plain)	Oryza sativa	200	cup	200	≈ 1 heaped cup	6.7	90	70	10	180
BR-RA-009	Ragi porridge (water, no salt)	Eleusine coracana	200	cup	200	≈ 1 cup	3.6	130	110	10	160
BR-OC-010	Oats chilla (plain)	Avena sativa	90	chilla	90	≈ 1 medium	7	120	170	40	170
BR-VE-011	Veg omelette (1 egg + veg, no cheese)	—	100	omelette	100	≈ 1 small	11	170	120	120	150
BR-EG-012	Egg, hard-boiled (whole)	Gallus gallus domesticus	50	egg	50	≈ 1 egg (large)	6.3	86	63	62	78
BR-EW-013	Egg white omelette (2 whites)	—	34	egg whites	17	≈ 2 whites	7	10	108	110	34
BR-HV-014	Handvo (baked, plain)	—	90	piece	90	≈ 1 piece	10	150	200	150	220
BR-KH-015	Khaman (steamed, nylon style)	—	60	piece	60	≈ 1 piece	6.7	56	122	46	160
BR-SB-016	Sabudana upma (small, low salt)	Manihot esculenta	120	katori (bowl)	120	≈ ¾ bowl	2	45	110	10	230
BR-MU-017	Millet upma (foxtail, low salt)	Setaria italica	150	katori (bowl)	150	≈ 1 bowl	4.5	150	120	10	210
BR-RI-018	Ragi idli (no salt)	Eleusine coracana + Oryza sativa	70	idli	35	≈ 2 idlis	3	55	55	6	140
BR-OI-019	Oats idli (no salt)	Avena sativa + Oryza sativa	70	idli	35	≈ 2 idlis	3.3	55	60	7	135
BR-VU-020	Veg upma (rava, very low salt)	Semolina	150	katori (bowl)	150	≈ 1 bowl	4	120	105	12	200
BR-PP-021	Paneer bhurji (light, no added salt)	Paneer (cow milk)	100	portion	100	≈ 1 small portion	11	180	140	30	260
BR-BP-022	Besan-oats chilla (50:50)	—	90	chilla	90	≈ 1 medium	10	150	180	35	190
BR-MC-023	Moong sprouts chilla (no salt)	Vigna radiata	90	chilla	90	≈ 1 medium	8	130	210	20	170
BR-ID-024	Idiyappam + veg (plain, no salt)	Oryza sativa	220	plate	220	≈ 1 plate	7.5	100	85	12	220
BR-DL-025	Dal-cheela (urad+moong, plain)	V. mungo + V. radiata	90	chilla	90	≈ 1 medium	8.5	150	220	30	180
BR-026	Millet pongal (foxtail + moong, low salt)	Setaria italica + Vigna radiata	180	bowl	180	≈ 1 bowl	5.8	145	160	25	210
BR-027	Vegetable dalia (broken wheat)	Triticum aestivum	180	bowl	180	≈ 1 bowl	6.2	150	175	22	200
BR-028	Rava upma (semolina, plain)	Triticum aestivum	150	bowl	150	≈ 1 bowl	4	120	105	12	220
BR-029	Oats-ragi porridge (50 : 50, water)	Avena sativa + Eleusine coracana	200	cup	200	≈ 1 cup	4.1	160	130	14	190
BR-030	Ragi malt drink (water-based)	Eleusine coracana	180	glass	180	≈ 1 glass	3.5	130	115	10	160
BR-031	Sprouted moong salad (no salt)	Vigna radiata	100	bowl	100	≈ 1 bowl	7	120	190	10	90
BR-032	Steamed idli (ragi-rice mix)	Eleusine coracana + Oryza sativa	70	idli	35	≈ 2 idlis	3	55	55	6	140
BR-033	Millet dosa (barnyard millet)	Echinochloa frumentacea	80	dosa (8″)	80	≈ 1 dosa	3.8	90	88	8	160
BR-034	Oats dosa (no soda, no salt)	Avena sativa	90	dosa (8″)	90	≈ 1 dosa	4	95	95	9	170
BR-035	Ragi uttapam (plain)	Eleusine coracana	100	dosa (8″)	100	≈ 1 uttapam	4.2	100	110	10	180
BR-036	Veg adai (small, no soda)	Vigna mungo + Cicer arietinum	90	adai	90	≈ 1 adai	8.8	160	210	30	190
BR-037	Handvo (baked mixed lentil)	—	90	piece	90	≈ 1 piece	10	150	200	150	220
BR-038	Thepla (methi, low salt)	Triticum aestivum	80	thepla	40	≈ 2 theplas	5	110	130	18	250
BR-039	Vegetable oats idli	Avena sativa	70	idli	35	≈ 2 idlis	3.3	55	60	7	135
BR-040	Besan-rava pancake (no soda)	Cicer arietinum + Semolina	90	chilla	90	≈ 1 medium	8.5	150	170	25	200
BR-041	Vegetable semiya (vermicelli) upma	Triticum durum	150	bowl	150	≈ 1 bowl	5.1	115	100	14	210
BR-042	Sweet potato chaat (baked)	Ipomoea batatas	120	bowl	120	≈ ¾ bowl	2.1	52	236	18	170
BR-043	Roasted makhana (phool)	Euryale ferox	30	bowl	30	≈ 1½ katori	6	140	120	5	120
BR-044	Boiled corn cup (plain)	Zea mays	100	cup	100	≈ 1 cup	3.3	89	218	15	110
BR-045	Oats-banana smoothie (water base)	Avena sativa + Musa paradisiaca	200	glass	200	≈ 1 glass	4.5	130	230	20	190
BR-046	Vegetable sandwich (no cheese, low salt)	—	150	sandwich	150	≈ 1 sandwich	7	150	180	200	220
BR-047	Ragi pancake (plain, no sugar)	Eleusine coracana	100	piece	100	≈ 1 medium	5.5	120	105	8	180
BR-048	Sabudana chilla (no peanuts)	Manihot esculenta	100	chilla	100	≈ 1 medium	2.5	45	120	12	230
BR-049	Moong dal appe (no soda)	Vigna radiata	80	appe	80	≈ 1 portion (6 pieces)	8	130	200	18	190
BR-050	Steamed veg momos (no soy sauce)	Wheat + Veg filling	100	pieces	25	≈ 4 pieces	5.2	95	125	60	160
BR-051	Oats-banana pancake (egg white, no sugar)	Avena sativa + Musa paradisiaca	150	pancake	75	≈ 2 medium	7.2	130	200	40	190
BR-052	Greek yogurt bowl (low fat, no nuts)	Fermented milk	200	bowl	200	≈ 1 bowl	8	180	260	60	120
BR-053	Vegetable wrap (whole wheat, no cheese)	Triticum aestivum + veg mix	180	wrap	180	≈ 1 wrap	7.5	170	240	210	240
BR-054	Millet crepe (foxtail + egg white)	Setaria italica	120	crepe	120	≈ 1 medium	9	150	160	60	180
BR-055	Overnight oats (water, chia 1 tsp)	Avena sativa	200	cup	200	≈ 1 cup	6.2	180	165	30	190
BR-056	Vegetable quinoa porridge	Chenopodium quinoa	180	bowl	180	≈ 1 bowl	6.5	190	200	40	210
BR-057	Tofu scramble (low salt, with onion/tomato)	Glycine max (curds)	150	portion	150	≈ 1 portion	13	180	160	50	150
BR-058	Paneer-veggie wrap (whole wheat, low salt)	Paneer + Triticum aestivum	200	wrap	200	≈ 1 wrap	13	210	250	220	280
BR-059	Egg-white scramble with spinach (30 g spinach)	Gallus gallus domesticus	120	portion	120	≈ 1 portion	11	140	170	125	90
BR-060	Vegetable soup (clear, no salt added)	—	200	bowl	200	≈ 1 bowl	2	40	120	25	40
BR-061	Smoothie (pear + oats + milk 60 ml)	Pyrus communis + Avena sativa	220	glass	220	≈ 1 glass	5.2	140	230	35	190
BR-062	Rice flakes + milk (low fat)	Oryza sativa	200	bowl	200	≈ 1 bowl	5	160	150	45	180
BR-063	Boiled egg + toast (whole grain)	Gallus gallus domesticus + Triticum aestivum	90	set	90	≈ 1 egg + 1 toast	8.5	115	140	95	150
BR-064	Vegetable millet cutlet (baked)	Setaria italica	100	piece	50	≈ 2 pieces	6	100	150	70	180
BR-065	Ragi banana malt (drink)	Eleusine coracana + Musa paradisiaca	180	glass	180	≈ 1 glass	4	130	210	25	170
BR-066	Vegetable millet poha (barnyard, low salt)	Echinochloa frumentacea	150	bowl	150	≈ 1 bowl	4.8	135	140	20	190
BR-067	Multigrain porridge (water base)	Millet mix	200	cup	200	≈ 1 cup	5.8	170	180	25	190
BR-068	Vegetable ragi handvo (baked)	Eleusine coracana	100	piece	100	≈ 1 piece	7.2	150	160	60	220
BR-069	Lentil pancake (urad + moong mix, no salt)	Vigna mungo + Vigna radiata	100	pancake	100	≈ 1 medium	8.2	145	190	28	200
BR-070	Plain millet idli (barnyard)	Echinochloa frumentacea	80	idli	40	≈ 2 idlis	3.2	60	60	6	120
SN-001	Roasted Makhana (plain)	Euryale ferox	30	katori (bowl)	30	≈ 1½ katori	6	140	120	5	120
SN-002	Roasted Chana (dry)	Cicer arietinum	40	katori (bowl)	40	≈ 1 bowl	7.8	145	180	10	160
SN-003	Boiled Corn Cup (plain)	Zea mays	100	cup	100	≈ 1 cup	3.3	89	218	15	110
SN-004	Sweet Potato (baked chaat)	Ipomoea batatas	120	bowl	120	≈ ¾ bowl	2.1	52	236	18	170
SN-005	Vegetable Cutlet (baked)	—	100	piece	50	≈ 2 pieces	5.5	120	150	80	180
SN-006	Steamed Handvo (slice)	—	90	piece	90	≈ 1 piece	9	155	210	95	220
SN-007	Dhokla (steamed, low salt)	—	55	piece	55	≈ 1 piece	5.7	30	241	120	150
SN-008	Fruit Chaat (apple + pear + orange)	mixed fruit	150	bowl	150	≈ 1 bowl	1.2	25	210	5	95
SN-009	Sprouts Chaat (no salt)	Vigna radiata	100	bowl	100	≈ 1 bowl	7	120	190	10	90
SN-010	Bhel (no chutney, low salt)	puffed rice + veg mix	80	bowl	80	≈ 1 bowl	3.1	85	100	90	160
SN-011	Veg Sandwich (no cheese)	Triticum aestivum + veg mix	150	sandwich	150	≈ 1 sandwich	7	150	180	200	240
SN-012	Cucumber Tomato Sandwich	Triticum aestivum	130	sandwich	130	≈ 1 sandwich	5	110	150	150	210
SN-013	Millet Khichdi (barnyard + moong)	Echinochloa frumentacea	200	bowl	200	≈ 1 bowl	6.5	160	180	22	210
SN-014	Sabudana Khichdi (no peanuts)	Manihot esculenta	150	bowl	150	≈ 1 bowl	3.5	60	160	15	230
SN-015	Oats Bhel (no salt, dry-roasted oats)	Avena sativa	80	bowl	80	≈ 1 bowl	4.5	95	120	12	180
SN-016	Vegetable Soup (clear, no salt)	—	200	bowl	200	≈ 1 bowl	2	40	120	25	40
SN-017	Fruit Smoothie (pear + papaya + milk 60 ml)	Pyrus communis + Carica papaya	220	glass	220	≈ 1 glass	4.8	120	200	25	160
SN-018	Paneer Tikki (baked, no salt)	Paneer (cow milk)	90	piece	45	≈ 2 pieces	10	190	140	50	220
SN-019	Vegetable Momos (steamed, no sauce)	—	100	pieces	25	≈ 4 pieces	5.2	95	125	60	160
SN-020	Millet Puffs (roasted)	Setaria italica	25	cup	25	≈ 1 cup	2.6	45	65	8	110
SN-021	Mini idli (plain, no sambhar)	Oryza sativa	100	pieces	10	≈ 10 pieces	3.8	75	80	10	180
SN-022	Ragi crisps (baked)	Eleusine coracana	30	pieces	15	≈ 2 pieces	2.8	70	60	40	140
SN-023	Khakhra – whole-wheat (low salt)	Triticum aestivum	30	pieces	15	≈ 2 pieces	3.5	90	100	70	135
SN-024	Ragi khakhra (low salt)	Eleusine coracana	30	pieces	15	≈ 2 pieces	3	85	90	70	130
SN-025	Sundal – moong (tempered, no salt)	Vigna radiata	100	bowl	100	≈ 1 bowl	6.5	120	200	15	140
SN-026	Hummus + veggie sticks (no-salt hummus)	Cicer arietinum + mixed veg	140	plate	—	60 g hummus + 80 g veg	5.5	120	200	80	180
SN-027	Curd + cucumber bowl	Fermented milk + Cucumis sativus	180	bowl	180	≈ 1 bowl	6	110	220	60	110
SN-028	Baked falafel (mini, low salt)	Cicer arietinum	60	pieces	20	≈ 3 pieces	5.5	120	150	120	150
SN-029	Oats tikki (baked)	Avena sativa	90	pieces	30	≈ 3 pieces	6	110	140	70	170
SN-030	Millet puff bhel (no chutney)	Setaria/Echinochloa + veg	60	bowl	60	≈ 1 small bowl	3	70	90	60	140
SN-031	Poha chaat (small, low salt)	Oryza sativa (flattened)	100	bowl	100	≈ 1 bowl	2.5	60	70	5	120
SN-032	Tomato-herb clear soup	Solanum lycopersicum	180	bowl	180	≈ 1 bowl	2	35	220	25	50
SN-033	Chicken tikka (grilled, no added salt)	Gallus gallus domesticus	100	portion	100	≈ 4–5 pieces	22	180	250	90	180
SN-034	Fish tikka (surmai/pomfret, grilled)	Scomberomorus/ Pomfret sp.	100	portion	100	≈ 4–5 cubes	20	200	400	80	180
SN-035	Prawn skewers (grilled, no sauce)	Penaeus sp.	100	portion	100	≈ 6–8 prawns	24	220	260	120	120
SN-036	Egg bhurji lettuce wraps	Gallus gallus domesticus	120	wraps	—	1 egg + 1 white in lettuce	14	170	190	150	180
SN-037	Boiled egg chaat (½ yolk + 2 whites)	—	90	plate	—	≈ 1 set	12	140	140	130	110
SN-038	Paneer tikka (grilled, low salt)	Paneer (cow milk)	100	portion	100	≈ 6–8 cubes	16	200	160	70	230
SN-039	Tofu tikka (grilled)	Glycine max (curd)	100	portion	100	≈ 6–8 cubes	12	150	160	20	120
SN-040	Vegetable khandvi (steamed)	Cicer arietinum	70	pieces	10	≈ 7 pieces	4.5	80	100	70	150
SN-041	Mini uttapam (plain, 3″)	Oryza sativa	90	pieces	30	≈ 3 pieces	3.6	80	95	10	170
SN-042	Baked samosa (small, low salt)	—	60	piece	60	≈ 1 piece	4	70	150	150	160
SN-043	Chicken clear soup	Gallus gallus domesticus	200	bowl	200	≈ 1 bowl	10	120	150	90	90
SN-044	Poached fish salad (no dressing)	Marine fish	150	bowl	150	fish + veg	22	210	320	80	220
SN-045	Fruit-yogurt parfait (no nuts)	Fermented milk + fruit	180	glass	180	≈ 1 glass	6.5	120	220	60	140
LN-001	Vegetable curd rice (low-salt)	Oryza sativa + Curd	200	bowl	200	≈ 1 bowl	6	140	160	35	210
LN-002	Lauki chana dal (light curry)	Lagenaria siceraria + Cicer arietinum	150	bowl	150	≈ 1 bowl	7.5	165	220	40	180
LN-003	Tinda-moong curry (no salt)	Vigna radiata + Tinda	150	bowl	150	≈ 1 bowl	6.5	140	190	25	160
LN-004	Jeera rice (1 tsp ghee, low salt)	Oryza sativa	150	bowl	150	≈ 1 bowl	4.2	110	120	10	215
LN-005	Ragi roti + curd + cucumber	Eleusine coracana + Curd	160	set	160	1 roti + curd	6	150	200	45	230
LN-006	Steamed veg momos + mint dip (no salt)	—	100	pieces	25	≈ 4 pieces	5.5	95	125	60	160
LN-007	Moong dal khichdi (veg, no salt)	Vigna radiata + Oryza sativa	200	bowl	200	≈ 1 bowl	7	160	200	25	230
LN-008	Mixed millet pulao (foxtail + veg)	Setaria italica + veg mix	180	bowl	180	≈ 1 bowl	6.8	175	210	30	250
LN-009	Paneer bhurji (low salt) + phulka (2)	Paneer + Triticum aestivum	200	set	200	≈ 1 portion	14	200	230	90	280
LN-010	Vegetable stew (Kerala style, coconut milk)	Mixed veg	180	bowl	180	≈ 1 bowl	4.5	130	200	25	210
LN-011	Lemon rice (mild, no chili)	Oryza sativa	180	bowl	180	≈ 1 bowl	4	125	140	18	230
LN-012	Egg curry (no salt) + steamed rice	Gallus gallus domesticus + Oryza sativa	220	plate	220	1 egg + rice	13	185	250	70	260
LN-013	Grilled fish + vegetable curry	Pomfret sp. + veg mix	200	plate	200	≈ 1 plate	22	210	290	80	280
LN-014	Moong sprouts + brown rice bowl	Vigna radiata + Oryza sativa	200	bowl	200	≈ 1 bowl	8	180	210	40	250
LN-015	Quinoa + vegetable curry (low salt)	Chenopodium quinoa + veg mix	200	bowl	200	≈ 1 bowl	6.5	190	210	30	240
LN-016	Chicken stew (South Indian style, no salt)	Gallus gallus domesticus	200	bowl	200	≈ 1 bowl	18	220	260	70	230
LN-017	Masoor dal + lauki (tadka free)	Lens culinaris + Lagenaria siceraria	150	bowl	150	≈ 1 bowl	8	180	240	25	210
LN-018	Rava idli (3) + vegetable sambar (low salt)	Semolina + vegetable mix	180	plate	180	≈ 3 idlis + sambar	7	150	200	60	250
LN-019	Moong dal dosa + mint chutney	Vigna radiata	150	plate	150	≈ 2 dosa + dip	8.5	160	190	55	240
LN-020	Millet pongal (South Indian style)	Setaria italica + Vigna radiata	200	bowl	200	≈ 1 bowl	6.2	145	160	25	210
LN-021	Oats vegetable pulao (low salt)	Avena sativa	200	bowl	200	≈ 1 bowl	5.8	160	170	25	230
LN-022	Bottle-gourd thepla (2) + curd dip	Lagenaria siceraria + Triticum aestivum	100	set	100	≈ 2 pieces	6	130	180	40	190
LN-023	Chicken fried brown rice (low oil + no salt)	Gallus gallus domesticus + Oryza sativa	220	plate	220	≈ 1 plate	19	230	300	80	310
LN-024	Rajma cutlet (baked, no salt)	Phaseolus vulgaris	90	pieces	45	≈ 2 pieces	7	160	200	55	190
LN-025	Tofu + broccoli stir-fry (olive oil 1 tsp)	Glycine max + Brassica oleracea	200	bowl	200	≈ 1 bowl	12	190	220	60	220
LN-026	Pumpkin masala (low salt) + phulka (2)	Cucurbita maxima + Triticum aestivum	200	set	200	≈ 1 plate	6.5	140	210	55	230
LN-027	Poha millet bowl + vegetable raita	Oryza sativa (flattened) + curd	200	bowl	200	≈ 1 bowl	5.2	130	180	45	220
LN-028	Egg-white rice bowl + peas & beans	Gallus gallus domesticus + veg mix	220	bowl	220	≈ 1 bowl	16	190	250	65	290
LN-029	Grilled paneer salad (bell peppers + spinach)	Paneer + Veg mix	180	bowl	180	≈ 1 bowl	14	200	230	80	260
LN-030	Palak corn curry + jeera rice	Spinacia oleracea + Zea mays	200	plate	200	≈ 1 plate	8	160	220	70	280
LN-031	Bottle gourd curry + steamed rice	Lagenaria siceraria + Oryza sativa	200	bowl	200	≈ 1 bowl	6	140	180	35	230
LN-032	Masoor dal khichdi (no tadka)	Lens culinaris + Oryza sativa	200	bowl	200	≈ 1 bowl	7.5	175	210	30	240
LN-033	Plain vegetable biryani (low oil, no chili)	Oryza sativa + Veg mix	200	bowl	200	≈ 1 bowl	6.8	160	230	70	280
LN-034	Quinoa upma (vegetable, no salt)	Chenopodium quinoa	200	bowl	200	≈ 1 bowl	7	190	210	25	230
LN-035	Ragi paratha + bottle gourd raita	Eleusine coracana + Curd	180	plate	180	2 parathas	8	150	200	45	260
LN-036	Green moong curry + rice	Vigna radiata + Oryza sativa	200	plate	200	≈ 1 plate	8.2	170	240	50	270
LN-037	Lauki kofta (baked, no salt) + phulka	Lagenaria siceraria + Triticum aestivum	180	plate	180	≈ 2 koftas + 2 phulkas	9	160	200	70	280
LN-038	Boiled egg curry + veg pulao (low salt)	Gallus gallus domesticus	220	plate	220	≈ 1 plate	14	190	240	80	300
LN-039	Oats vegetable khichdi (low salt)	Avena sativa + Veg mix	200	bowl	200	≈ 1 bowl	6	160	180	30	250
LN-040	Chicken stew + ragi roti	Gallus gallus domesticus + Eleusine coracana	220	plate	220	≈ 1 plate	19	230	290	85	320
LN-041	Mixed lentil curry (urad + moong + masoor)	Vigna mungo + Lens culinaris + Vigna radiata	150	bowl	150	≈ 1 bowl	9	180	230	35	230
LN-042	Mixed veg curry (low salt) + brown rice	Mixed veg + Oryza sativa	200	plate	200	≈ 1 plate	7	150	220	50	270
LN-043	Tofu bhurji + jeera rice	Glycine max (curd) + Oryza sativa	200	plate	200	≈ 1 plate	13	190	210	40	260
LN-044	Grilled paneer salad + wheat toast (1)	Paneer (cow milk) + Triticum aestivum	180	plate	180	≈ 1 plate	14	200	240	90	280
LN-045	Cabbage-methi sabzi + ragi phulka	Brassica oleracea + Eleusine coracana	160	plate	160	1 bowl sabzi + 2 phulkas	6.2	150	190	50	230
LN-046	Lemon quinoa rice (no salt)	Chenopodium quinoa	200	bowl	200	≈ 1 bowl	6.5	175	190	30	240
LN-047	Vegetable curd pulao	Oryza sativa + Curd	200	bowl	200	≈ 1 bowl	6	160	200	35	260
LN-048	Fish curry (light coconut) + steamed rice	Pomfret sp. + Oryza sativa	220	plate	220	≈ 1 plate	22	220	310	90	310
LN-049	Chicken rice bowl (boiled chicken)	Gallus gallus domesticus + Oryza sativa	220	bowl	220	≈ 1 bowl	18	230	280	80	300
LN-050	Soya cutlet (baked, low salt) + salad	Glycine max + veg	150	plate	150	≈ 2 pieces + salad	12	180	210	70	260
LN-051	Paneer methi curry + jeera rice	Paneer (cow milk) + Trigonella foenum-graecum	200	plate	200	≈ 1 plate	15	210	250	85	300
LN-052	Egg-white biryani (1 yolk max)	Gallus gallus domesticus + Oryza sativa	220	plate	220	≈ 1 plate	17	200	270	70	290
LN-053	Bajra roti + lauki-tomato sabzi	Pennisetum glaucum + Lagenaria siceraria	160	set	160	≈ 2 rotis + sabzi	7	150	190	45	240
LN-054	Veg dalia + sprout salad	Triticum aestivum + Vigna radiata	200	plate	200	≈ 1 plate	8.5	170	200	40	250
LN-055	Mushroom-peas curry + brown rice	Agaricus bisporus + Pisum sativum + Oryza sativa	200	plate	200	≈ 1 plate	9	190	260	60	280
LN-056	Sambar + plain idli (2) (low salt)	Lentil mix + Oryza sativa	180	plate	180	≈ 2 idlis + sambar	7.5	150	190	55	230
LN-057	Vegetable handvo (baked, low salt)	Mixed lentils + veg	120	piece	60	≈ 2 small pieces	9.5	160	220	110	230`;

const parseRow = (row: string): string[] => {
    return row.split('\t');
};

const getMealSlots = (foodCode: string): ('Breakfast' | 'Lunch' | 'Dinner' | 'Snacks')[] => {
    const prefix = foodCode.substring(0, 2).toUpperCase();
    if (prefix === 'BR') return ['Breakfast'];
    if (prefix === 'LN' || prefix === 'DR' || prefix === 'DF') return ['Lunch', 'Dinner'];
    if (prefix === 'SN') return ['Snacks'];
    
    // Default logic for DRC codes, etc.
    const lowerCaseFood = foodCode.toLowerCase();
    if (lowerCaseFood.includes('dosa') || lowerCaseFood.includes('idli') || lowerCaseFood.includes('paratha') || lowerCaseFood.includes('poha') || lowerCaseFood.includes('upma')) {
        return ['Breakfast', 'Lunch'];
    }
    if (lowerCaseFood.includes('sandwich') || lowerCaseFood.includes('bread')) {
        return ['Breakfast', 'Snacks'];
    }
     if (lowerCaseFood.startsWith('fr-')) {
        return ['Snacks'];
    }

    return ['Lunch', 'Dinner']; // Default for most curries and rice dishes
};


const lines = tsvData.trim().split('\n');
const headers = parseRow(lines[0]);
const colIndices: { [key: string]: number } = {};
headers.forEach((h, i) => {
    const key = h.replace(/\[.*?\]/g, '').trim().replace(/\s+/g, '_').toLowerCase();
    colIndices[key] = i;
});

const phosphorusIndex = headers.findIndex(h => h.toLowerCase().includes('phosphorous'));

export const FOOD_DATASET: FoodDataItem[] = lines.slice(1).map(line => {
    const values = parseRow(line);
    const grams = parseFloat(values[colIndices['grams_per_unit_(assumed)']]);
    const protein = parseFloat(values[colIndices['protein_(protcnt)']]);
    const phosphorus = phosphorusIndex !== -1 ? parseFloat(values[phosphorusIndex]) : 0;
    const potassium = parseFloat(values[colIndices['potassium_(k)']]);
    const sodium = parseFloat(values[colIndices['sodium_(na)']]);
    const energy = parseFloat(values[colIndices['energy_(kcal)']]);

    return {
        foodCode: values[colIndices['food_code']],
        foodItem: values[colIndices['food_item']],
        quantityUnit: values[colIndices['household_unit']],
        gramsPerUnit: grams,
        proteinPerGram: grams > 0 ? protein / grams : 0,
        phosphorusPerGram: grams > 0 ? phosphorus / grams : 0,
        potassiumPerGram: grams > 0 ? potassium / grams : 0,
        sodiumPerGram: grams > 0 ? sodium / grams : 0,
        energyPerGram: grams > 0 ? energy / grams : 0,
        allowedSlots: getMealSlots(values[colIndices['food_code']])
    };
}).filter(item => item.gramsPerUnit > 0);