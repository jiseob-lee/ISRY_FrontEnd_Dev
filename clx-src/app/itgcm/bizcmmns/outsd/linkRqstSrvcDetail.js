/************************************************
 * @파일명 : linkRqstSrvcDetail.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2023. 3. 20. 오전 8:59:16
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            if(psStatus == "save"){
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
    if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
    
    // 그리드 내 컬럼 유효성 체크
    if (!util.validate(app, "grdId")) return false;
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            doList("save");
        }
    });
}

/**
 * 공통코드 조회
 */
function fn_callCommCd() {
    
    /*공통 서비스 호출 (공통코드)*/
    util.Submit.send(app, "subOnload", function(pbSuccess) {
        if (pbSuccess) {
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            util.Control.redraw(app, "grpData");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){

    var voInitValue = app.getHostProperty("initValue");
    
    if(voInitValue){
        
        console.log(voInitValue);
        
        app.lookup("dsList").insertRow(0);
        
        fn_callCommCd();
        
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_NM"              , voInitValue["rowData"]["RSC_PRVSV_ID"]);                  /* 자원제공서비스ID*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_NM"              , voInitValue["rowData"]["RSC_PVSN_MBD_ID"]);               /* 자원제공주체ID*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_MBD_NM"           , voInitValue["rowData"]["RSC_PVSN_MBD_NM"]);               /* 자원제공주체명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_MBD_ADDR"         , voInitValue["rowData"]["RSC_PVSN_MBD_ADDR"]);             /* 자원제공주체주소*/
        util.DataSet.setValue(app, "dsList", 0, "SRV_RQST_INST_TYP_DTL_CD"  , voInitValue["rowData"]["SRV_RQST_INST_TYP_DTL_CD"]);      /* 서비스의뢰기관유형상세코드*/
        util.DataSet.setValue(app, "dsList", 0, "SRV_RQST_INST_TYP_DTL_NM"  , voInitValue["rowData"]["SRV_RQST_INST_TYP_DTL_NM"]);      /* 서비스의뢰기관유형상세코드명*/
        util.DataSet.setValue(app, "dsList", 0, "WLRSC_PRVSV_CLS_ID"        , voInitValue["rowData"]["WLRSC_PRVSV_CLS_ID"]);            /* 복지자원제공서비스분류ID*/
        util.DataSet.setValue(app, "dsList", 0, "WLRSC_PRVSV_CNM"           , voInitValue["rowData"]["WLRSC_PRVSV_CNM"]);               /* 복지자원제공서비스분류명*/
        
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_NM"              , voInitValue["rowData"]["RSC_PRVSV_NM"]);                  /* 자원제공서비스명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_PGM_NM"          , voInitValue["rowData"]["RSC_PRVSV_PGM_NM"]);              /* 자원제공서비스프로그램명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_DC"              , voInitValue["rowData"]["RSC_PRVSV_DC"]);                  /* 자원제공서비스설명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_MBD_NM"           , voInitValue["rowData"]["RSC_PVSN_MBD_NM"]);               /* 자원제공기관*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_BGNG_YMD"        , voInitValue["rowData"]["RSC_PRVSV_BGNG_YMD"]);            /* 자원제공시작기간*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_END_YMD"         , voInitValue["rowData"]["RSC_PRVSV_END_YMD"]);             /* 자원제공종료기간*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SRV_TCD"          , voInitValue["rowData"]["RSC_PVSN_SRV_TCD"]);              /* 서비스유형코드*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SRV_TNM"          , voInitValue["rowData"]["RSC_PVSN_SRV_TNM"]);              /* 서비스유형코드명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_OTM_YN"          , voInitValue["rowData"]["RSC_PRVSV_OTM_YN"]);               /* 자원제공서비스일회성여부*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_SCD"             , voInitValue["rowData"]["RSC_PRVSV_SCD"]);                 /* 자원제공서비스상태코드*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PRVSV_SNM"             , voInitValue["rowData"]["RSC_PRVSV_SNM"]);                  /* 자원제공서비스상태코드명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SYS_DCD"          , voInitValue["rowData"]["RSC_PVSN_SYS_DCD"]);               /* 자원제공시스템구분코드*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SYS_DNM"          , voInitValue["rowData"]["RSC_PVSN_SYS_DNM"]);               /* 자원제공시스템국분코드명*/
        
        util.DataSet.setValue(app, "dsList", 0, "PIC_FLNM"                  , voInitValue["rowData"]["PIC_FLNM"]);
        util.DataSet.setValue(app, "dsList", 0, "PIC_TELNO"                 , voInitValue["rowData"]["PIC_TELNO"]);
        util.DataSet.setValue(app, "dsList", 0, "PIC_MPNO"                  , voInitValue["rowData"]["PIC_MPNO"]);
        util.DataSet.setValue(app, "dsList", 0, "PIC_EMADR"                 , voInitValue["rowData"]["PIC_EMADR"]);
        util.DataSet.setValue(app, "dsList", 0, "HMPG_URL"                  , voInitValue["rowData"]["HMPG_URL"]);                       /* 홈페이지URL*/
        
        util.DataSet.setValue(app, "dsList", 0, "PVSN_QTY"                  , voInitValue["rowData"]["PVSN_QTY"]);                       /* 제공수량*/
        util.DataSet.setValue(app, "dsList", 0, "PVSN_AMT"                  , voInitValue["rowData"]["PVSN_AMT"]);                       /* 제공금액*/
        util.DataSet.setValue(app, "dsList", 0, "DPSTN_TAM"                 , voInitValue["rowData"]["DPSTN_TAM"]);                      /* 기탁총액*/
        util.DataSet.setValue(app, "dsList", 0, "DPSTN_TTL_QTY"             , voInitValue["rowData"]["DPSTN_TTL_QTY"]);                  /* 기탁총수량*/
        util.DataSet.setValue(app, "dsList", 0, "DPSTN_PVSN_CYC_CD"         , voInitValue["rowData"]["DPSTN_PVSN_CYC_CD"]);              /* 기탁제공주기코드*/
        util.DataSet.setValue(app, "dsList", 0, "DPSTN_PVSN_CYC_NM"         , voInitValue["rowData"]["DPSTN_PVSN_CYC_NM"]);              /* 기탁제공주기코드명*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SRSP_UNIT_CD"     , voInitValue["rowData"]["RSC_PVSN_SRSP_UNIT_CD"]);          /* 자원제공서비스지원단위코드*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_SRSP_UNIT_NM"     , voInitValue["rowData"]["RSC_PVSN_SRSP_UNIT_NM"]);          /* 자원제공서비스지원단위코드명*/
        util.DataSet.setValue(app, "dsList", 0, "DPPS_FLNM"                 , voInitValue["rowData"]["DPPS_FLNM"]);                      /* 기탁자성명*/
        util.DataSet.setValue(app, "dsList", 0, "DPPS_TELNO"                , voInitValue["rowData"]["DPPS_TELNO"]);                     /* 기탁자전화번호*/
        util.DataSet.setValue(app, "dsList", 0, "DPSTN_UNIT_UPRC"           , voInitValue["rowData"]["DPSTN_UNIT_UPRC"]);                /* 기탁단위단가*/
        util.DataSet.setValue(app, "dsList", 0, "SLBNAM_AMT"                , voInitValue["rowData"]["SLBNAM_AMT"]);                     /* 본인부담금액*/
        util.DataSet.setValue(app, "dsList", 0, "SPRT_TMCNT"                , voInitValue["rowData"]["SPRT_TMCNT"]);                     /* 지원횟수*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_CYC_CD"           , voInitValue["rowData"]["RSC_PVSN_CYC_CD"]);                /* 자원제공주기코드*/
        util.DataSet.setValue(app, "dsList", 0, "RSC_PVSN_CYC_NM"           , voInitValue["rowData"]["RSC_PVSN_CYC_NM"]);                /* 자원제공주기코드명*/
        util.DataSet.setValue(app, "dsList", 0, "UTL_FXCNT"                 , voInitValue["rowData"]["UTL_FXCNT"]);                      /* 이용정원수*/
        util.DataSet.setValue(app, "dsList", 0, "UTL_NOPE"                  , voInitValue["rowData"]["UTL_NOPE"]);                       /* 이용인원수*/
        util.DataSet.setValue(app, "dsList", 0, "UTL_PSBLT_NOPE"            , voInitValue["rowData"]["UTL_PSBLT_NOPE"]);                 /* 이용가능인원수*/
        util.DataSet.setValue(app, "dsList", 0, "UTL_WTPS_NT"               , voInitValue["rowData"]["UTL_WTPS_NT"]);                    /* 이용대기자수*/
        util.DataSet.setValue(app, "dsList", 0, "SRVC_NOPE"                 , voInitValue["rowData"]["SRVC_NOPE"]);                      /* 봉사인원수*/
        util.DataSet.setValue(app, "dsList", 0, "SRVC_PSBLT_REGN_CN"        , voInitValue["rowData"]["SRVC_PSBLT_REGN_CN"]);             /* 봉사가능지역내용*/
        util.DataSet.setValue(app, "dsList", 0, "REGN_CARE_RSC_YN"          , voInitValue["rowData"]["REGN_CARE_RSC_YN"]);               /* 지역돌봄자원여부*/
        util.DataSet.setValue(app, "dsList", 0, "SINFO_INCL_RSC_YN"         , voInitValue["rowData"]["SINFO_INCL_RSC_YN"]);              /* 민감정보포함자원여부*/
        util.DataSet.setValue(app, "dsList", 0, "ONAP_PSBLT_YN"             , voInitValue["rowData"]["ONAP_PSBLT_YN"]);                  /* 온라인신청가능여부*/
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */        
        
        util.Control.redraw(app, "grpData");
        
        util.Control.setReadOnly(app, true, "grpData");
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click(e){
    var btn8 = e.control;
    
    app.close();
}
