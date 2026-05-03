/************************************************
 * @파일명 : clipReportPop.js
 * @프로그램명 :  
 * @작성자 : Lee.Seoung.Jae
 * @작성일자: 2022. 8. 30. 오후 3:48:53
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

var util = createCommonUtil();

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var voInitValue = app.getHostProperty("initValue");
    
    //console.log("voInitValue", voInitValue);
    
    // 디자인 편집기에서 UDC의 앱속성을 확인해주십시오.
    var report = app.lookup("cmnreportemb1");
    
    var dmSearch = app.lookup("dmSearch");
    //dmSearch.build(voInitValue);
    dmSearch.setValue("CRTF_ISSU_MNG_NO", voInitValue.CRTF_ISSU_MNG_NO);
    dmSearch.setValue("CRTF_SE_CD", voInitValue.CRTF_SE_CD);
    dmSearch.setValue("NM_DECPT", voInitValue.NM_DECPT);
    dmSearch.setValue("TRPR_TELNO", voInitValue.TRPR_TELNO);
    dmSearch.setValue("RRNO_ENCPT", voInitValue.RRNO_ENCPT);
    dmSearch.setValue("ENTSC_SUM", voInitValue.ENTSC_SUM);
    dmSearch.setValue("BFE_CTNUTN_ENTRNC_YN", voInitValue.BFE_CTNUTN_ENTRNC_YN);
    dmSearch.setValue("CASE_MNG_NO", voInitValue.CASE_MNG_NO);
    dmSearch.setValue("CASE_MNG_ODRNO", voInitValue.CASE_MNG_ODRNO);
    dmSearch.setValue("FLNM_ENCPT", voInitValue.FLNM_ENCPT);
    dmSearch.setValue("FILE_INFO", voInitValue.FILE_INFO);
    dmSearch.setValue("STOFRESN", voInitValue.STOFRESN);                //청소년상담-사유서
    dmSearch.setValue("INDEX_SN", voInitValue.INDEX_SN);                //청소년상담-기자재수령
    dmSearch.setValue("EDU_ATDRN_SN", voInitValue.EDU_ATDRN_SN);        //청소년상담-교육이수증
    dmSearch.setValue("INST_NO", voInitValue.INST_NO);
    dmSearch.setValue("UNT_TASKWK_SE_CD", voInitValue.UNT_TASKWK_SE_CD);
    dmSearch.setValue("APLY_RCPT_SN", voInitValue.APLY_RCPT_SN);
    dmSearch.setValue("TRPR_INFO_NO", voInitValue.TRPR_INFO_NO);
    dmSearch.setValue("SRVY_RSPDNT_NM1", voInitValue.SRVY_RSPDNT_NM1);  //디딤-심리평가결과서
    dmSearch.setValue("SRVY_RSPDNT_NM2", voInitValue.SRVY_RSPDNT_NM2);  //디딤-심리평가결과서
    dmSearch.setValue("SRVY_RSPDNT_NM3", voInitValue.SRVY_RSPDNT_NM3);  //디딤-심리평가결과서
    dmSearch.setValue("SRVY_RSPDNT_NM4", voInitValue.SRVY_RSPDNT_NM4);  //디딤-심리평가결과서
    dmSearch.setValue("SRVY_RSPDNT_NM5", voInitValue.SRVY_RSPDNT_NM5);  //디딤-심리평가결과서
    dmSearch.setValue("INDIVID_NM", voInitValue.INDIVID_NM);  //디딤-문제행동 발생보고서
    dmSearch.setValue("WEEKLY_NM", voInitValue.WEEKLY_NM);  //디딤-문제행동 발생보고서
    dmSearch.setValue("ANIGHT_NM", voInitValue.ANIGHT_NM);  //디딤-문제행동 발생보고서
    dmSearch.setValue("BNIGHT_NM", voInitValue.BNIGHT_NM);  //디딤-문제행동 발생보고서
    dmSearch.setValue("WRT_YMD", voInitValue.WRT_YMD);  //디딤-문제행동 발생보고서
    dmSearch.setValue("INCDNT_ACDNT_CL_SE_CD", voInitValue.INCDNT_ACDNT_CL_SE_CD);  //디딤-문제행동 발생보고서
    dmSearch.setValue("MNG_SN", voInitValue.MNG_SN);  //디딤-문제행동 발생보고서
    dmSearch.setValue("TRMN_CASE_MNG_NO", voInitValue.TRMN_CASE_MNG_NO);
    dmSearch.setValue("TRMN_CASE_MNG_ODRNO", voInitValue.TRMN_CASE_MNG_ODRNO);
    dmSearch.setValue("OFFCS_INST_NO", voInitValue.OFFCS_INST_NO);
    dmSearch.setValue("OFFCS_INST_NM", voInitValue.OFFCS_INST_NM);
    dmSearch.setValue("OFFCS_PIC_NO", voInitValue.OFFCS_PIC_NO);
    dmSearch.setValue("OFFCS_PIC_NM", voInitValue.OFFCS_PIC_NM);
    dmSearch.setValue("EQUIP_ATCMFL1", voInitValue.EQUIP_ATCMFL1);  //기자재첨부파일1
    dmSearch.setValue("EQUIP_ATCMFL2", voInitValue.EQUIP_ATCMFL2);  //기자재첨부파일2
    dmSearch.setValue("EQUIP_ATCMFL3", voInitValue.EQUIP_ATCMFL3);  //기자재첨부파일3
    dmSearch.setValue("EQUIP_ATCMFL4", voInitValue.EQUIP_ATCMFL4);  //기자재첨부파일4
    dmSearch.setValue("SUM_GR_DSCSN_HR", voInitValue.SUM_GR_DSCSN_HR);  //종사자 상담경력 확인서 집단상담합계
    dmSearch.setValue("OPT_PIC_NM", util.Auth.getUserInfo(app, "USER_NM"));  //종사자 상담경력 확인서 집단상담합계
    
    addOffcs();
    
    var filePath = '';
    switch(dmSearch.getValue("CRTF_SE_CD")){
    	case '01' :
    		filePath = '표준화서식01_서비스_이용_확인서.crf'
    		break;
    	case '02' :
            filePath = '표준화서식02_서비스_이용_상세_확인서.crf'
            break;
        case '03' :
            filePath = '표준화서식03_입퇴소_확인서.crf'
            break;
        case '04' :
            filePath = '표준화서식04_청소년쉼터_임대주택신청용.crf'
            break;
        case '05' :
            filePath = '표준화서식05_청소년쉼터_자립지원수당_신청용.crf'
            break;
        case '06' :
            if(voInitValue.UNT_TASKWK_SE_CD == 'U07' || voInitValue.UNT_TASKWK_SE_CD == 'U08'){
                filePath = '표준화서식06_입교대상자_선정_통지서_CSEMDS.crf'
            }else{
                filePath = '표준화서식06_입교대상자_선정_통지서.crf'
            }
            break;
        case '07' :
            if(voInitValue.UNT_TASKWK_SE_CD == 'U07' || voInitValue.UNT_TASKWK_SE_CD == 'U08'){
                filePath = '표준화서식07_입교·수료_확인서_CSEMDS.crf'
            }else{
                filePath = '표준화서식07_입교·수료_확인서.crf'
            }
            break;
        case '08' :
            filePath = '표준화서식08_교육_참가자_출석_확인서.crf'
            break;
        case '09' :
            filePath = '표준화서식09_종사자_상담경력_확인서.crf'
            break;
        case '10' :
            filePath = '표준화서식10_청소년쉼터_자원봉사활동_확인서.crf'
            break;
        case '11' :
            filePath = '표준화서식11_학업중단_숙려제_소견서.crf'
            break;
        case '12' :
            filePath = '표준화서식12_청소년상담1388 상담확인서.crf'
            break;
        case '13' :
            filePath = '표준화서식08_1_교육_참가자_출석_확인.crf'
            break;
        case '14' :
            filePath = '표준화서식13_청소년_생활_기록부.crf'                             //14~17번 공통코드 누락되어있고 17번 부터 번호 하나씩 밀림.
            break;
        case '15' :
            filePath = '표준화서식14_사유서.crf'
            break;
        case '16' :
            filePath = '표준화서식15_청소년사이버상담센터_기자재_수령_확인서.crf'
            break;
        case '17' :
            filePath = '표준화서식16_재택근무지_변경_신청서.crf'
            break;
        case '18' :
            filePath = '표준화서식17_개별화(사례)관리_계획.crf'
            break;
        case '19' :
            filePath = '표준화서식18_개별화(사례)관리_종결보고서.crf'
            break;
        case '20' :
            filePath = '표준화서식19_심리평가_결과_보고서.crf'
            break;
        case '21' :
            filePath = '표준화서식20_문제행동_발생보고서.crf'
            break;
        case '22' :
            filePath = '표준화서식22_교육이수증.crf'
            break;
    }
    
    //console.log("filePath", filePath);
    
    report.setAppProperty("filePath", filePath);
    report.setAppProperty("data", dmSearch);
    
    report.setReportParam();
    
}

/**
 * 직인 구해서 파라미터로 넘겨주기
 */
function addOffcs(){
    var dmSearch = app.lookup("dmSearch");
    var dmOffcs = app.lookup("dmOffcs");
    util.Submit.send(app, "subList", function(pbSuccess){
    	if(pbSuccess){
//    app.lookup("img1").src = dmOffcs.getValue("STRG_COURS_FILE_NM");
            var strFilePath = dmOffcs.getValue("STRG_COURS_NM") + dmOffcs.getValue("STRG_FILE_NM");
            var strFileNm = dmOffcs.getValue("REAL_FILE_NM");
            var strFileSz = dmOffcs.getValue("FILE_SZ");
            var strExtnNm = dmOffcs.getValue("FILE_EXTN_NM");
            var strAtfino = dmOffcs.getValue("ATFINO");
            var strMngSn = dmOffcs.getValue("MNG_SN");
            var strServerFileNm = dmOffcs.getValue("STRG_FILE_NM");
                
//        var realFilePath = util.File.makePreviewURL(app, strFileNm, strAtfino, strMngSn, strServerFileNm, "");
//        var realFilePath = "http://10.33.2.59/upfile/idb/U15/MAIN/2023/2/7/2023-02-07_6650b0b6-de64-43b3-8671-1a000c4e6aee.png";
    
            var realFilePath = "/upfile/" + dmOffcs.getValue("STRG_COURS_NM").split("\\").join("/") + dmOffcs.getValue("STRG_FILE_NM");
    
            var profile = util.Auth.getUserInfo(app, "PROFILE"); // 서버 PROFILE
            
            var domain = "";
            
            switch (profile) {
                case "local": // 로컬호스트
                    domain = "http://localhost:8880/ISRY_BackEnd";
                    break;
                case "dev2": // 개발서버 : 톰캣, JBoss
                    if (location.href.indexOf("/ISRY_BackEnd") > -1) {
                        domain = "http://10.33.2.59:8880";
                    } else {
                        domain = "http://10.33.2.59";
                    }
                    break;
                case "real1": // 행정망 운영
                    domain = "https://gov.youthsafety.go.kr";
                    break;
                case "real2": // 인터넷망 운영 
                    domain = "https://gov.youthsafety.go.kr";
                    break;
                case "pre": // 인터넷망 스테이징 운영 
                    domain = "https://pre.youthsafety.go.kr";
                    break;
                default:
                    break;
            }
            
            realFilePath = domain + realFilePath;
            
            
            app.lookup("grpData").redraw();
            dmSearch.setValue("STRG_COURS_FILE_NM", realFilePath);  
            console.log("realFilePath : " + realFilePath);
            console.log("STRG_COURS_FILE_NM : " + dmSearch.getValue("STRG_COURS_FILE_NM"));
    	}
    });
}
