/************************************************
 * @파일명 : linkOutsdMohwTrprRqstDmnd.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 29. 오전 9:04:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util           = createCommonUtil();
var vsFormat       = app.getAppProperty("format");
var vdTodayDate    = moment().format(vsFormat); // 오늘일자
var vsToday        = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)
var vsCurrentYear  = moment().subtract(0, "months").format("YYYY");     // 올해연도(YYYY)

var userId         = util.Auth.getUserInfo(app, "USER_ID"); // 사용자ID
var userNm         = util.Auth.getUserInfo(app, "USER_NM"); // 사용자명
var userContacts   = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd  = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD"); // 단위업무
var untTaskwk      = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", ""); // 단위업무

var msCrudType     = "READ";
var sEsbStatus     = "";        // 연계상태
var sRrnoValYn     = "";        // 주민번호값 여부

// 테스트용
var enfsnNo        = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm         = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo         = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호
var sWrdTelNo      = (util.Auth.getUserInfo(app, "WRD_TELNO")) == null ? "" : (util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", ""));
var sMblNo         = (util.Auth.getUserInfo(app, "MOBILE"))    == null ? "" : (util.Auth.getUserInfo(app, "MOBILE").replace("-", "").replace("-", ""));

var mdfcnButton    = ""; // 수정권한 
var delButton      = ""; // 삭제권한 
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 목록 데이터 조회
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
        
        console.log(app.lookup("dsCAB120Save").getRowDataRanged());
        
        // 화면 readOnly, 하단버튼 Visible 설정        
        fn_setDtlCrud("READ");          
        
        // 서비스의뢰접수결과 CAB100 주민번호 여부 확인 
//        var sTrprRrno      = app.lookup("dsCAB100").getValue(0, "TRPR_RRNO");             /* 대상자주민등록번호*/
//        var sTrprRrnoEncpt = app.lookup("dsCAB100").getValue(0, "TRPR_RRNO_ENCPT");       /* 대상자주민등록번호암호화*/     
//        // 주민번호가 들어온경우 (단 주민번호는 필수가 아님)
//        if (rrnoValChk(sTrprRrno) == "Y"){
//            app.lookup("dsCAB100").setValue(0, "TRPR_BRDT"       , rrnoSxdcChk(sTrprRrno));      /* 생년월일 */
//            app.lookup("dsCAB100").setValue(0, "TRPR_RRNO_SEX_CD", rrnoBrdtChk(sTrprRrno));      /* 성별*/
//        }
        
        /*
         * 의뢰접수결과의 연계상태가 “Y”이면 수정이 불가능 함
            외부연계(복지부연계, 병무청연계) 관련 연계상태 구분값에 대하여 정리하여 보내드립니다.
            
            수신(외부 --> 여가부)
            ==> 연계상태(ESB_STATUS) : 'S' ==> 여가부에서 아직 연계완료되지 않은건
            ==> 관련 연계데이터에 대한 수신이 완료되면 "Y'로 업데이트
            
            발신(여가부 --> 외부)
            ==> 연계상태(ESB_STATUS) : 'N'으로 insert 시에 넣음
            ==> 연계 발신이 완료되면 솔루션에서 "S'로 업데이트 예정
             * 
         */
        // 서비스의뢰접수결과 CAB110 연계상태    
         sEsbStatus = app.lookup("dsCAB120Save").getValue(0, "ESB_STATUS");
         
         /* 서비스의뢰신청유형코드(001 : 대상자의뢰, 002 : 서비스의뢰)*/
         var sSrvRqstAplyTcd = app.lookup("dsCAB120Save").getRowData(0).SRV_RQST_APLY_TCD;
         if (sSrvRqstAplyTcd != '' && sSrvRqstAplyTcd != null && sSrvRqstAplyTcd != null){
            selectSrvRqstAplyTcd(sSrvRqstAplyTcd);
            
            
         }
        if(sSrvRqstAplyTcd == '001'){
            /* 희망지원코드목록*/
            var sHopeSprtCdLst= app.lookup("dsCAB120Save").getRowData(0).HOPE_SPRT_CD_LST;
            selectHopeSprtCdLst(sHopeSprtCdLst);
        }
        
        var ass= app.lookup("dsCAB120Save").getRowData(0).RQST_PRCS_SRV_INST_NM;
        var bss= app.lookup("dsCAB120Save").getRowData(0).RQST_RSC_PRVSV_NM;
         
          // 연계상태
        if (sEsbStatus == "S" || sEsbStatus == "Y"){
            util.Control.setVisible(app,  false , ["btnSave", "btnUpdate", "btnRestore"]); // 저장, 수정, 취소
        }else if (sEsbStatus == "N"){
            util.Control.setVisible(app,  true  , ["btnUpdate"]); // 수정          
            util.Control.setVisible(app,  false , ["btnSave", "btnRestore"]); // 저장, 취소          
        }else if (sEsbStatus == "" || sEsbStatus == null){
            util.Control.setVisible(app,  false  , ["btnSave", "btnRestore"]); // 저장, 취소          
        }
        
        // 상태확인용 메세지 (TEST후 삭제)
//        if (sEsbStatus == "S" || sEsbStatus == "Y"){
//            util.Msg.alert(app, "복지부 연계중으로 서비스의뢰접수 수정이 불가합니다.", null, function(){
//            }, "연계상태");
//        }else if (sEsbStatus == "N"){
//            util.Msg.alert(app, "복지부 연계전으로 서비스의뢰접수 수정이 가능합니다.", null, function(){
//                util.Control.setFocus(app, "cmb_RQST_PRSLT_DTL_CD");                      
//            }, "연계상태");
//        }else if (sEsbStatus == "" || sEsbStatus == null){
//            util.Msg.alert(app, "복지부 서비스의뢰접수 연계 등록이 가능합니다.", null, function(){
//                util.Control.setFocus(app, "cmb_RQST_PRSLT_DTL_CD");                      
//            }, "연계상태");
//        }  
         
    });
}

/**
 * 데이터 저장
 */
function doSave(){
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            util.Msg.alert(app, "INF-M000", "입력하신 내용이 저장 되었습니다.");
            console.log(app.lookup("dmSearch").getDatas());
            doList("save");
        } else {
            util.Msg.alert(app, "INF-M000", "저장이 되지 않았습니다.");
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
            
        /* 공통코드 미지원 필터(삭제, 미지원)*/ 
        /* 2022-12-19 공통코드 필터 / 공통코드 삭제 or 미지원 저장 불가*/
        var vcCmbList = AppUtil.getComponentList(app, "grpData", "combobox");
        var vcRdoList = AppUtil.getComponentList(app, "grpData", "radiobutton");
        var filterExp = "label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0"; 
        
        for (var idx = 0; idx < vcCmbList.length; idx++){
            
            var vcCmbId    = vcCmbList[idx].id;
            var vcCmbCtrol = app.lookup(vcCmbId);
            
            var cmbFbl  = vcCmbCtrol.fieldLabel;
            var cmbText = vcCmbCtrol.text;
    
             /* 코드필터*/
            if(vcCmbId != "" && vcCmbId != null){
                 vcCmbCtrol.filterExp = filterExp;
            }   
        }          
        for (var idx = 0; idx < vcRdoList.length; idx++){
            
            var vcRdoId    = vcRdoList[idx].id;
            var vcRdoCtrol = app.lookup(vcRdoId);
            
            var rdoFbl  = vcRdoCtrol.fieldLabel;
            var rdoText = vcRdoCtrol.text;
    
             /* 코드필터*/
            if(vcRdoId != "" && vcRdoId != null){
                 vcRdoCtrol.filterExp = filterExp;
            }   
        }           
            
            // 목록화면에서 상세에 setDtlInfo 함수실행요청시 subOnload 서브미션의
            // done 여부를 알수 없기 때문에 redraw 적용
            //util.Control.redraw(app, "grpSearch");
            util.Control.redraw(app, "grpData");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {
    
//    fn_callCommCd(); // 공통코드 조회
//    console.log("CRUD.TYPE=[" + psType + "]");
    if (psType == "READ") {
        
        msCrudType = "READ";
//        app.lookup("ipb_MSNGR_ID").style.addClass("non-readonly");
        // 대상자주민번호가 필수가 아니기 때문에 주민번호가 들어오지 않을 경우 서비스의뢰접수결과 저장시 성별을 선택해야하기위해 각각 readOnly 설정
        // 주민번호가 들어올경우는 주민번호 7번째 자리로 남,여 성별 구분하여 설정
        // 주민번호 값 여부 
//        switch(sRrnoValYn){
//            case "Y":
//                util.Control.setReadOnly(app, true, ["grpTrprInfo","grpRqstDmndAplyInfo","grpRqstPic","grpRqstDmndResultList"]);    // 대상자정보, 의뢰신청정보, 의뢰담당자, 의뢰결과목록
//                break;
//            case "N":
//                util.Control.setReadOnly(app, false, ["cmb_TRPR_RRNO_SEX_CD"]);
//                util.Control.setReadOnly(app, true, ["opt_TRPR_FLNM", "opt_TRPR_RRNO", "dti_TRPR_BRDT","opt_TRPR_TELNO", "opt_TRPR_MPNO", "opt_TRPR_RDNM_ZIP", "opt_TRPR_RDNMADR", "opt_TRPR_RDNM_DTLADR", "rdb_TRPR_PRVC_PVAGR_YN"]);                
//                util.Control.setReadOnly(app, true, ["grpRqstDmndAplyInfo","grpRqstPic","grpRqstDmndResultList"]);    // 의뢰신청정보, 의뢰담당자, 의뢰결과목록
//                break;
//            default :
//                util.Control.setReadOnly(app, true, ["grpTrprInfo","grpRqstDmndAplyInfo","grpRqstPic","grpRqstDmndResultList"]);    // 대상자정보, 의뢰신청정보, 의뢰담당자, 의뢰결과목록
//                break;
//        }

        // 화면목록 READ_ONLY (대상자정보, 의뢰신청정보, 의뢰기관 및 담당자)
        util.Control.setReadOnly(app, true, ["grpTrprInfo", "grpRqstDmndAplyInfo", "grpRqstInstPic"]);
        
        
    } else {
        if (psType == "CREATE") {
            msCrudType = "CREATE";
            
            // 화면 열릴시 포커스 설정
            app.lookup("sipb_TRPR_FLNM").focus();
                        
            util.Control.setVisible(app, true , ["btnSave"]); // 저장
            util.Control.setVisible(app, false, ["btnUpdate", "btnRestore"]); // 수정, 취소
        } else if (psType == "UPDATE") {
            msCrudType = "UPDATE";
            
                // 화면목록 READ_ONLY (대상자정보, 의뢰신청정보, 의뢰기관 및 담당자)
                util.Control.setReadOnly(app, true, ["grpTrprInfo"]);            
                // 화면목록 READ_ONLY 해제
                util.Control.setReadOnly(app, false, ["grpRqstDmndAplyInfo", "grpRqstInstPic"]);
                
                // 3. 서비스의뢰신청유형 코드 SRV_RQST_APLY_TCD /* 001:대상자의뢰, 002:서비스의뢰*/
                var sSrvRqstAplyTcd = app.lookup("dsCAB120Save").getValue(0, "SRV_RQST_APLY_TCD");
                if (sSrvRqstAplyTcd == "001"){
                    
                    // 8. 의뢰서비스기관명 RQST_SRV_INST_NM, 27. 희망지원코드 HOPE_SPRT_CD_LST
                    util.Control.setEnable(app, true, ["sipb_RQST_PRCS_SRV_INST_NM", "cmb_HOPE_SPRT_CD_LST"]);
                    
                    // 28. 희망지원기타내용 HOPE_SPRT_ETC_CN
                    var sHopeSprtEtcCn = app.lookup("dsCAB120Save").getValue(0, "HOPE_SPRT_ETC_CN");
                    if (sHopeSprtEtcCn != "" && sHopeSprtEtcCn.length > 0){
                        util.Control.setEnable(app, true, ["ipb_HOPE_SPRT_ETC_CN"]);
                    }
                }else if(sSrvRqstAplyTcd == "002"){
                    util.Control.setEnable(app, true, ["sipb_RQST_RSC_PRVSV_NM"]);
                }
            // 의뢰서비스일자
            util.Control.setEnable(app, true, ["dti_RQST_APLY_SRV_BGNG_YMD", "dti_RQST_APLY_SRV_END_YMD"]);
            util.Control.setVisible(app, true , ["btnSave", "btnRestore"]); // 저장, 취소
            util.Control.setVisible(app, false, ["btnUpdate"]); // 수정
            } 
        }
        
    if(mdfcnButton != "Y"){ // 수정 권한 없음
        util.Control.setVisible(app, false , ["btnUpdate"]);
    }
    if(delButton != "Y"){ // 삭제 권한 없음
        util.Control.setVisible(app, false , ["btnDelete"]);
    }
        
    util.Control.redraw(app, "grpData");
}

/**
 * 숫자입력 여부 체크
 * @param {String} controlId
 */
function onlyNumber(controlId){
    
    if (ValueUtil.isNull(controlId)) return false;
    
    var controlVal = app.lookup(controlId).value;
    var boNumber = ValueUtil.isNumber(controlVal);
    
    if (! boNumber){
        var psTitle = "알림";
        var psMsgId = "숫자만 입력 가능합니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.reset(app, controlId);
            util.Control.setFocus(app, controlId);
        }, psTitle);
    }
}

/** 일자범위 기간 차이체크
 * @param {String} startDate
 * @param {String} endDate
 */
function dataRangeChk_fn(startDate, endDate){
    
    /* 2022-11-02 YOO.CHI.HOON 단위결함 서비스의뢰일자 시작종료일 범위체크로 추가*/
    if( ValueUtil.isNull(startDate) || ValueUtil.isNull(endDate)) return false;
    
    var getStartDateLen = ValueUtil.getLength(startDate);
    var getEndDateLen   = ValueUtil.getLength(endDate);
    if (getStartDateLen != 8 || getEndDateLen != 8) return false;
    
    var iStartDate      = ValueUtil.fixNumber(startDate);
    var iEndDate        = ValueUtil.fixNumber(endDate);
    var boStartDateNum  = ValueUtil.isNumber(iStartDate);
    var boEndDateNum    = ValueUtil.isNumber(iEndDate);
    
    if (boStartDateNum == false || boEndDateNum == false) return false;
    
    var boReturnVal     = true;
    
    var startDateYear   = startDate.substring(0, 4);                 
    var startDateMonth  = startDate.substring(4, 6);                
    var startDateDay    = startDate.substring(6, 8); 
    
    var endDateYear     = endDate.substring(0, 4);                 
    var endDateMonth    = endDate.substring(4, 6);                
    var endDateDay      = endDate.substring(6, 8);                     
    
    // 연도
    var iStartDateYear  = ValueUtil.fixNumber(startDateYear);
    var iEndDateYear    = ValueUtil.fixNumber(endDateYear);
    var yearStartRange  = iStartDateYear - iEndDateYear;
    var yearEndRange    = iEndDateYear   - iStartDateYear;
    // 월
    var iStartDateMonth = ValueUtil.fixNumber(startDateMonth);
    var iEndDateMonth   = ValueUtil.fixNumber(endDateMonth);
    var monthStartRange = iStartDateMonth - iEndDateMonth;
    var monthEndRange   = iEndDateMonth   - iStartDateMonth;
    // 일
    var iStartDateDay   = ValueUtil.fixNumber(startDateDay);
    var iEndDateDay     = ValueUtil.fixNumber(endDateDay);
    var dayStartRange   = iStartDateDay - iEndDateDay;     
    var dayEndRange     = iEndDateDay   - iStartDateDay;     

    var psTitle = "의뢰서비스기간";
    var psMsgId = "서비스시작연도~서비스종료연도 기간 확인 바랍니다.";
    /* 시작년도, 종료년도 확인*/
    if (yearStartRange > 0 || yearEndRange < 0){
        util.Msg.alert(app, psMsgId, null, function(){
        }, psTitle);
        boReturnVal = false;
    }
    psTitle = "의뢰서비스기간";
    psMsgId = "서비스시작월~서비스종료월 입력월 확인 바랍니다.";    
    
    if (monthStartRange > 0 || monthEndRange < 0){
        util.Msg.alert(app, psMsgId, null, function(){
        }, psTitle);
        boReturnVal = false;                
    }
    psTitle = "의뢰서비스기간";
    psMsgId = "서비스시작일~서비스종료일 입력일 확인 바랍니다.";    
    
    if (monthStartRange == 0 && dayEndRange < 0){
        util.Msg.alert(app, psMsgId, null, function(){
        }, psTitle);
        boReturnVal = false;                
    }
    return boReturnVal;
}

/**
 * 서비스의뢰신청유형코드 선택시 희망지원구분목록 선택여부 화면변경
 * @param {String} psSeltVal
 */
function selectSrvRqstAplyTcd(psSeltVal){
    
    // 3. 서비스의뢰신청유형 코드 SRV_RQST_APLY_TCD (서비스의뢰의 신청유형을 표시하는 코드 )
    /* 001:대상자의뢰, 002:서비스의뢰*/
    
    var grdFomLot = app.lookup("grpRqstAplyInfo1").getLayout();    
    
    // 1. 의뢰신청유형이 대상자의뢰(001)인 경우 기관선택 팝업 실행하여 선택
    if ( psSeltVal == "001"){
        
        /* 31.처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD*/
        /* 32. 의뢰처리서비스기관ID RQST_PRCS_SRV_INST_ID*/
        /* 33. 의뢰처리서비스기관명 RQST_PRCS_SRV_INST_NM*/
        /* 34.의뢰원천기관자원제공서비스ID RQST_SRC_INST_RSC_PRVSV_ID*/
        /* 35.의뢰자원제공서비스명 RQST_RSC_PRVSV_NM*/
//        app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD" , "");

        if(msCrudType =="CREATE" || msCrudType == "UPDATE"){
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM"         , "");    
            app.lookup("dsCAB120Save").setValue(0, "RQST_APLY_SRV_BGNG_YMD"    , "");    
            app.lookup("dsCAB120Save").setValue(0, "RQST_APLY_SRV_END_YMD"     , "");    
            
            util.Control.reset(app, "cbg_HOPE_SPRT_CD_LST");
            util.Control.reset(app, "txa_HOPE_SPRT_ETC_CN");                
        }
            
        util.Control.setEnable(app, true, ["sipb_RQST_PRCS_SRV_INST_NM", "cbg_HOPE_SPRT_CD_LST", "dti_RQST_APLY_SRV_BGNG_YMD", "dti_RQST_APLY_SRV_END_YMD"]);
        util.Control.setReadOnly(app, true, ["sipb_RQST_PRCS_SRV_INST_NM"]);
        util.Control.setReadOnly(app, true, ["sipb_RQST_RSC_PRVSV_NM"]);


        /* 의뢰서비스시작일*/    
        var bgngYmdClass = app.lookup("opt_RQST_APLY_SRV_BGNG_YMD1").style.getClasses();
        if(bgngYmdClass.indexOf('label require') >= 0){
            app.lookup("opt_RQST_APLY_SRV_BGNG_YMD1").style.removeClass('label require');
        }
        app.lookup("opt_RQST_APLY_SRV_BGNG_YMD1").style.addClass("label");
        app.lookup("dti_RQST_APLY_SRV_BGNG_YMD").userAttr("required", "N"); 
        /* 의뢰서비스종료일*/        
        var endYmdClass = app.lookup("opt_RQST_APLY_SRV_END_YMD1").style.getClasses();
        if(endYmdClass.indexOf('label require') >= 0){
            app.lookup("opt_RQST_APLY_SRV_END_YMD1").style.removeClass('label require');
        }
        app.lookup("opt_RQST_APLY_SRV_END_YMD1").style.addClass("label");
        app.lookup("dti_RQST_APLY_SRV_END_YMD").userAttr("required", "N"); 
        
        /* 의뢰서비스명*/        
        app.lookup("opt_RQST_RSC_PRVSV_NM1").style.addClass("label");
        app.lookup("sipb_RQST_RSC_PRVSV_NM").userAttr("required", "N");         
        /* 의뢰처리기관명*/        
        app.lookup("opt_RQST_PRCS_SRV_INST_NM1").style.addClass("label");
        app.lookup("sipb_RQST_PRCS_SRV_INST_NM").userAttr("required", "N");         
        /* 희망지원목록*/
        app.lookup("opt_HOPE_SPRT_CD_LST1").style.addClass("label require");
        /* 희망지원목록*/
        app.lookup("cbg_HOPE_SPRT_CD_LST").userAttr("required", "Y");  
        
        grdFomLot.setRowVisible(1, false);
        grdFomLot.setRowVisible(2, true);
        grdFomLot.setRowVisible(3, true);
        grdFomLot.setRowVisible(4, true);
        grdFomLot.setRowVisible(5, true);
        
    // 2. 의뢰신청유형이 서비스의뢰(002)인 경우 의뢰서비스 팝업 실행하여 선택
    }else if( psSeltVal == "002"){
        
        /* 27. 희망지원코드목록 HOPE_SPRT_CD_LST*/
        /* 28. 희망지원기타내용 HOPE_SPRT_ETC_CN */
        /* 31.처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD*/
        /* 32. 의뢰처리서비스기관ID RQST_PRCS_SRV_INST_ID*/
        /* 33. 의뢰처리서비스기관명 RQST_PRCS_SRV_INST_NM*/
        /* 34.의뢰원천기관자원제공서비스ID RQST_SRC_INST_RSC_PRVSV_ID*/
        /* 35.의뢰자원제공서비스명 RQST_RSC_PRVSV_NM*/
        
        if(msCrudType =="CREATE" || msCrudType == "UPDATE"){
            app.lookup("dsCAB120Save").setValue(0, "HOPE_SPRT_CD_LST"          , "");
            app.lookup("dsCAB120Save").setValue(0, "HOPE_SPRT_ETC_CN"          , "");
    //        app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD" , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM"         , "");
            app.lookup("dsCAB120Save").setValue(0, "RQST_APLY_SRV_BGNG_YMD"    , "");    
            app.lookup("dsCAB120Save").setValue(0, "RQST_APLY_SRV_END_YMD"     , "");              
        }        
        
        util.Control.setEnable(app, true, ["sipb_RQST_RSC_PRVSV_NM", "dti_RQST_APLY_SRV_BGNG_YMD", "dti_RQST_APLY_SRV_END_YMD"]);
        util.Control.setEnable(app, false, ["cbg_HOPE_SPRT_CD_LST"]);
        util.Control.setReadOnly(app, false, ["sipb_RQST_RSC_PRVSV_NM"]);
        util.Control.setReadOnly(app, true, ["sipb_RQST_PRCS_SRV_INST_NM"]);
                
                
        /* 의뢰서비스시작일*/        
        app.lookup("opt_RQST_APLY_SRV_BGNG_YMD1").style.addClass("label require");
        app.lookup("dti_RQST_APLY_SRV_BGNG_YMD").userAttr("required", "Y"); 
        /* 의뢰서비스종료일*/        
        app.lookup("opt_RQST_APLY_SRV_END_YMD1").style.addClass("label require");
        app.lookup("dti_RQST_APLY_SRV_END_YMD").userAttr("required", "Y"); 
        /* 의뢰서비스명*/        
        app.lookup("opt_RQST_RSC_PRVSV_NM1").style.addClass("label require");
        app.lookup("sipb_RQST_RSC_PRVSV_NM").userAttr("required", "Y"); 
        /* 의뢰처리기관명*/        
        app.lookup("opt_RQST_PRCS_SRV_INST_NM1").style.addClass("label require");
        app.lookup("sipb_RQST_PRCS_SRV_INST_NM").userAttr("required", "Y"); 
        /* 희망지원목록*/
        app.lookup("opt_HOPE_SPRT_CD_LST1").style.addClass("label");
        /* 희망지원목록*/
        app.lookup("cbg_HOPE_SPRT_CD_LST").userAttr("required", "N");   
        
        grdFomLot.setRowVisible(1, true);
        grdFomLot.setRowVisible(2, false);
        grdFomLot.setRowVisible(3, false);
        grdFomLot.setRowVisible(4, false);
        grdFomLot.setRowVisible(5, false);        
    }
    
    // 1. 서비스의뢰연계구분코드 SRV_RQST_LINK_DCD ( 지자체신청 : 001, 기관의뢰신청 : 002 ) , 서비스의뢰 연계를 구분하는코드
    // 인터페이스 설계서 명확히 물어봐야함 
    app.lookup("dsCAB120Save").setValue(0, "SRV_RQST_LINK_DCD", "001"); 
    // 2. 서비스의뢰신청구분코드 SRV_RQST_APLY_DCD ( 신청 : 001, 의뢰취소 : 002)   
    app.lookup("dsCAB120Save").setValue(0, "SRV_RQST_APLY_DCD", "001"); 
    // 16. 의뢰기관담당자알림사용여부    RQST_INST_PIC_NTCE_USE_YN ( default : 'N')
    util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_INST_PIC_NTCE_USE_YN" , "N");    
    
    // 31. 처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD ( 추천서비스API 이용 시 반환값 중 서비스의뢰기관유형상세코드 )
    app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD", "F001");      
    
    // 컨트롤 새고로침
    app.lookup("grpData").redraw();    
}

/** 희망지원구분목록 기타인경우 필수
 * @param {String} psSeltVal
 */
function selectHopeSprtCdLst(psSeltVal){
    
    var cmbBox =   app.lookup("cbg_HOPE_SPRT_CD_LST");
    var grdFomLot = app.lookup("grpRqstAplyInfo1").getLayout();
    
    /* 희망지원코드목록(다건선택)*/
    var sHopeSprtCdLst = app.lookup("dsCAB120Save").getValue(0, "HOPE_SPRT_CD_LST");
    var sEnableYn = '';    
    
//    if(psSeltVal == '' || psSeltVal == null || psSeltVal == "" || psSeltVal == undefined){
//        console.log('null or x');
//    }

    app.lookup("opt_HOPE_SPRT_ETC_CN").style.removeClass("label");
    app.lookup("opt_HOPE_SPRT_ETC_CN").style.removeClass("label require");
    
    /* 다건선택 중 기타가 선택된 경우*/
    if(psSeltVal.indexOf('999') >= 0){
        cmbBox.putValue("");
        sEnableYn = 'value == "999"'; /* 999제외 false / 999true*/
        
        app.lookup("cbg_HOPE_SPRT_CD_LST").enabledItemExp = sEnableYn;
        
        if(msCrudType =="CREATE" || msCrudType == "UPDATE"){
            util.Control.reset(app, "txa_HOPE_SPRT_ETC_CN");
        }        
        
        cmbBox.putValue("999");
        
        app.lookup("opt_HOPE_SPRT_ETC_CN").style.addClass("label require");
        app.lookup("txa_HOPE_SPRT_ETC_CN").userAttr("required", "Y");        
        
        grdFomLot.setRowVisible(6, true);
        grdFomLot.setRowVisible(7, true);
    }else if(psSeltVal.indexOf('999') == -1){
        
        sEnableYn = 'value != "999" || value == "999"';  /* 999제외 true /999 false*/      
        app.lookup("cbg_HOPE_SPRT_CD_LST").enabledItemExp = sEnableYn;
        
        if(msCrudType =="CREATE" || msCrudType == "UPDATE"){
            util.Control.reset(app, "txa_HOPE_SPRT_ETC_CN");
        }        
        
        app.lookup("opt_HOPE_SPRT_ETC_CN").style.addClass("label");        
        app.lookup("txa_HOPE_SPRT_ETC_CN").userAttr("required", "N");          
        
        grdFomLot.setRowVisible(6, false);
        grdFomLot.setRowVisible(7, false);
    }
    
    app.lookup("grpRqstAplyInfo1").redraw();
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
//  // 화면 구성시 필요한 데이터 조회
//  util.Submit.send(app, "subOnload", function(pbSuccess){
//      if(pbSuccess){
//          
//      }
//  });
    mdfcnButton = app.getAppProperty("mdfcnButton"); // 수정권한
    delButton = app.getAppProperty("delButton"); // 삭제권한
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    if(e.property == "type"){
        if (e.newValue == "READ"){
            
        } else if(e.newValue == "CREATE"){

            var voDataSet = app.lookup("dsCAB120Save").insertRowData(0);     /* 서비스의뢰요청 저장, 조회 DataSet Object row Add */
            
            // 11. 의뢰기관담당자성명 RQST_INST_PIC_FLNM
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_INST_PIC_FLNM" , userNm);            
            // 12. 의뢰기관담당자전화번호 RQST_INST_PIC_TELNO
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_INST_PIC_TELNO" , sWrdTelNo);            
            // 13. 의뢰기관담당자휴대전화번호 RQST_INST_PIC_MPNO
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_INST_PIC_MPNO" , sMblNo);         
            
             
            /*
            2023-03-06 복지부의뢰 회신
            서비스의뢰요청
            1. 서비스의뢰연계구분코드 목적지라서 001로 보내야하는데 002로 보냈다.
            2. 서비스의뢰신청유형코드 의뢰원천기관자원제공서비스ID 가 있으면 002로 001은 협의된게 없어서 002일텐데 확인부탁
            3. 대상자주민등록번호성별코드
            F, M 으로 들어가있는데, 요청 코드가 따로있다.
            성별코드 0 - 미기재 1 - 남성 2 - 여성 3 - 성별미상 9 - 기타
            4. 대상자주민등록번호
            협의에서 필수로 했었다. 필수값으로 되어있는데, 
            안들어오면 지자체 선생님이랑 통화를 해야할 거 같다.
            5. 대상자도로명우편번호
            우편번호로 법정동을 찾고, 법정동에서 행정동을 찾는데
            이걸로 어느 지자체에서 처리해야할지 기준이되는데, 
            대상자도로명주소, 대상자도로명상세주소가 데이터가 들어있으면 대상자도로명우편번호데이터를 넣어줘야 한다.
            6. 희망지원코드목록
            대상자 의뢰일때만 사용하는 코드인데, 복지부 여가부는 대상자의뢰일때를 협의한적이 없어서
            안보내면 된다
             */               
                
            // 1. 서비스의뢰연계구분코드 SRV_RQST_LINK_DCD ( 지자체신청 : 001, 기관의뢰신청 : 002 ) , 서비스의뢰 연계를 구분하는코드
            app.lookup("dsCAB120Save").setValue(0, "SRV_RQST_LINK_DCD", "001");                
            // 2. 서비스의뢰신청구분코드 SRV_RQST_APLY_DCD ( 신청 : 001, 의뢰취소 : 002)   
            app.lookup("dsCAB120Save").setValue(0, "SRV_RQST_APLY_DCD", "001"); 
            // 3. 서비스의뢰신청유형 코드 SRV_RQST_APLY_TCD (서비스의뢰의 신청유형을 표시하는 코드 )
            //app.lookup("dsCAB120Save").setValue(0, "SRV_RQST_APLY_TCD", "002");                     /* 001:대상자의뢰, 002:서비스의뢰*/
            // 16. 의뢰기관담당자알림사용여부    RQST_INST_PIC_NTCE_USE_YN ( default : 'N')
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_INST_PIC_NTCE_USE_YN" , "N");                               
                
            /*
              ※※※※※※※ (여가부 -> 복지부) 로 의뢰를 보낼시 ※※※※※※※※
           - 의뢰기관유형상세코드는 청소년안전망(K001)로 세팅해주시면됩니다.
           - 처리기관유형상세코드는 추천서비스API 이용 시 반환값 중 서비스의뢰기관유형상세코드라는 항목이 존재하고 해당항목으로 세팅해주시면 됩니다.
           - 의뢰처리서비스기관ID는 추천서비스API 이용 시 반환값 중 자원제공주체ID라는 항목이 존재하고 해당항목으로 세팅해주시면 됩니다.
           - 의뢰자원제공서비스ID는 추천서비스API 이용시 반환값 중 자원제공서비스ID라는 항목이 존재하고 해 당항목으로 세팅해주시면 됩니다.     
             */
            // 5. 의뢰처리기관유형상세코드 RQST_INST_TYP_DTL_CD (K001 청소년안전망시스템)
            app.lookup("dsCAB120Save").setValue(0, "RQST_INST_TYP_DTL_CD", "K001");         // - 의뢰기관유형상세코드는 청소년안전망(K001)로 세팅해주시면됩니다.
            // 6. 의뢰처리기관유형상세명 RQST_INST_TYP_DTL_NM (  K001 청소년안전망시스템)
            app.lookup("dsCAB120Save").setValue(0, "RQST_INST_TYP_DTL_NM", "청소년안전망시스템");     // - 의뢰기관유형상세코드는 청소년안전망(K001)로 세팅해주시면됩니다.       
            // 7. 의뢰서비스기관ID RQST_SRV_INST_ID ( 연계자원에 등록한 원천주체ID 복지자원주체id와 동일 )
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_SRV_INST_ID" , instNo);     // 테스트값
            // 8. 의뢰서비스기관명 RQST_SRV_INST_NM ( 원천자원주체명    복지자원주체명 )  
            util.DataSet.setValue(app, "dsCAB120Save", 0, "RQST_SRV_INST_NM" , instNm);     // 테스트값
            // 31. 처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD ( 추천서비스API 이용 시 반환값 중 서비스의뢰기관유형상세코드 )
            app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD", "F001");    
    
            fn_setDtlCrud("CREATE");
        }
    }else if (e.property == "data"){
        
        app.lookup("dmSearch").build(e.newValue);
        
        // 서비스상담의뢰ID : SRV_CNSRQ_ID 상세조회
        doList(); 
    }
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_TRPR_FLNMClick(e){
    var sipb_TRPR_FLNM = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var detailTitle = "대상자정보 조회";
    
    var vsChkCd      = 1;                                               
    var vsUntTaskwk  = untTaskwk;
    
    var voInitValue     = { "CHK_CD"     : vsChkCd,  
                            "UNT_TASKWK" : vsUntTaskwk};

    util.Dialog.open(app, detailUrl, detailTitle, 1280, 600, function(e) {
        
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;
        var dataSet     = app.lookup("dsCAB120");
        
        if(!ValueUtil.isNull(voReturnVal)){
              app.lookup("dsCAB120Save").setValue(0, "TRPR_INFO_NO"       , voReturnVal["TRPR_INFO_NO"]);      /* 대상자번호*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_FLNM"          , voReturnVal["TRPR_NM"]);           /* 대상자명*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_RRNO"          , voReturnVal["RRNO"]);              /* 대상자주민등록번호*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_BRDT"          , voReturnVal["TRPR_BRTH_YMD"]);     /* 대상자생년월일*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_RRNO_SEX_CD"   , voReturnVal["SXDC_SE_CD"]);        /* 대상자성별*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_TELNO"         , voReturnVal["TRPR_TELNO"]);        /* 대상자전화번호*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_MPNO"          , voReturnVal["MBL_TELNO"]);         /* 대상자휴대전화번호*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_ZIP"      , voReturnVal["ZIP"]);               /* 대상자우편번호*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNMADR"       , voReturnVal["PST_ADDR"]);          /* 대상자도로명주소*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_DTLADR"   , voReturnVal["DADDR"]);             /* 대상자도로명상세주소*/
              app.lookup("dsCAB120Save").setValue(0, "TRPR_PRVC_PVAGR_YN" , voReturnVal["PRVC_PVSN_AGRE_YN"]); /* 개인정보제공동의여부*/
          }  
            util.Control.redraw(app, "grpData");
            
    }, voInitValue);     
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_TRPR_FLNMClear(e){
    var sipb_TRPR_FLNM = e.control;
    
      app.lookup("dsCAB120Save").setValue(0, "TRPR_INFO_NO"       , null);      /* 대상자번호*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_FLNM"          , null);           /* 대상자명*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_RRNO"          , null);              /* 대상자주민등록번호*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_BRDT"          , null);     /* 대상자생년월일*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_RRNO_SEX_CD"   , null);        /* 대상자성별*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_TELNO"         , null);        /* 대상자전화번호*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_MPNO"          , null);         /* 대상자휴대전화번호*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_ZIP"      , null);               /* 대상자우편번호*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNMADR"       , null);          /* 대상자도로명주소*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_DTLADR"   , null);      /* 대상자도로명상세주소*/
      app.lookup("dsCAB120Save").setValue(0, "TRPR_PRVC_PVAGR_YN" , null); /* 개인정보제공동의여부*/
      util.Control.redraw(app, "grpData");    
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RQST_RSC_PRVSV_NMClick(e){
    var sipb_RQST_RSC_PRVSV_NM = e.control;
    
        // 복지부공유자원서비스 ID조회
        var voInitValue = {"RQST_SRV_INST_ID" : instNo};    /* 의뢰서비스기관ID*/ 
        util.Dialog.open(app, "app/itgcm/bizcmmns/outsd/linkRqstSrvcInq", "복지부공유자원 검색", 1160, 760, function(e){
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                
            /* 31.처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD*/
//            voReturnVal["SRV_RQST_INST_TYP_DTL_CD"]; /* 서비스의뢰기관유형상세코드*/
//            voReturnVal["SRV_RQST_INST_TYP_DTL_NM"]; /* 서비스의뢰기관유형상세명*/
            app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD", voReturnVal["SRV_RQST_INST_TYP_DTL_CD"]);
    
            /* 32. 의뢰처리서비스기관ID RQST_PRCS_SRV_INST_ID*/
            /* 33. 의뢰처리서비스기관명 RQST_PRCS_SRV_INST_NM*/
//            voReturnVal["RSC_PVSN_MBD_ID"];          /* 자원제공주체ID*/
//            voReturnVal["RSC_PVSN_MBD_NM"];          /* 자원제공주체명*/
//            voReturnVal["RSC_PVSN_MBD_ADDR"];        /* 자원제공주체주소*/                
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID", voReturnVal["RSC_PVSN_MBD_ID"]);
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM", voReturnVal["RSC_PVSN_MBD_NM"]);
            
            /* 34.의뢰원천기관자원제공서비스ID RQST_SRC_INST_RSC_PRVSV_ID*/
//            voReturnVal["RSC_PRVSV_ID"]; /* 자원제공서비스ID
            app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", voReturnVal["RSC_PRVSV_ID"]);
            
            /* 35.의뢰자원제공서비스명 RQST_RSC_PRVSV_NM*/
//            voReturnVal["RSC_PRVSV_NM"]; /* 자원제공서비스명*/
            app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM", voReturnVal["RSC_PRVSV_NM"]);

//            voReturnVal["WLRSC_PRVSV_CLS_ID"];       /* 복지부자원제공서비스분류ID(자원분류체계)*/
//            voReturnVal["WLRSC_PRVSV_CNM"];          /* 복지부자원제공서비스분류명(자원분류체계)*/
//            voReturnVal["RSC_PRVSV_PGM_NM"];         /* 자원제공서비스프로그램명*/
//            voReturnVal["RSC_PRVSV_DC"];             /* 자원제공서비스설명*/
//            voReturnVal["RSC_PRVSV_BGNG_YMD"];       /* 자원제공서비스시작일자*/
//            voReturnVal["RSC_PRVSV_END_YMD"];        /* 자원제공서비스종료일자*/
//            voReturnVal["RSC_PVSN_SRV_TCD"];         /* 자원제공서비스유형코드*/
//            voReturnVal["RSC_PVSN_SRV_TNM"];         /* 자원제공서비스유형코드명*/
//            voReturnVal["RSC_PRVSV_OTM_YN"];         /* 자원제공서비스일회성여부*/
//            voReturnVal["RSC_PRVSV_SCD"];            /* 자원제공서비스상태코드*/
//            voReturnVal["RSC_PRVSV_SNM"];            /* 자원제공서비스상태명*/
//            voReturnVal["RSC_PVSN_SYS_DCD"];         /* 자원제공시스템구분코드*/
//            voReturnVal["RSC_PVSN_SYS_DNM"];         /* 자원제공시스템구분코드명*/  
                
                util.Control.redraw(app, "grpRqstAplyInfo1");
            }
        }, voInitValue);
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RQST_RSC_PRVSV_NMClear(e){
    var sipb_RQST_RSC_PRVSV_NM = e.control;
    
    app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD" , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM"         , null);    
    
    app.lookup("grpRqstAplyInfo1").redraw();
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_RQST_SRV_INST_NMClick(e){
    var sipb_RQST_SRV_INST_NM = e.control;
    
    var appid       = "app/itgcm/bizcmmns/outsd/linkInstInq";
    var headerTitle = "기관 검색";
    var width       = 1200;
    var height      = 600;
    
    var voInitValue = {"RQST_SRV_INST_ID" : instNo};    /* 의뢰서비스기관ID*/   
                        
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
//            console.log(voReturnVal);
            
//            app.lookup("sipb_RQST_RSC_PRVSV_NM").value = voReturnVal["RSC_PRVSV_NM"];
            
            /* 31.처리의뢰기관유형상세코드 PRCS_RQST_INST_TYP_DTL_CD*/
//            voReturnVal["SRV_RQST_INST_TYP_DTL_CD"]; /* 서비스의뢰기관유형상세코드*/
//            voReturnVal["SRV_RQST_INST_TYP_DTL_NM"]; /* 서비스의뢰기관유형상세명*/
            app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD", (voReturnVal["SRV_RQST_INST_TYP_DTL_CD"] == null ? "F001" : voReturnVal["SRV_RQST_INST_TYP_DTL_CD"]));
    
            /* 32. 의뢰처리서비스기관ID RQST_PRCS_SRV_INST_ID*/
            /* 33. 의뢰처리서비스기관명 RQST_PRCS_SRV_INST_NM*/
//            voReturnVal["RSC_PVSN_MBD_ID"];          /* 자원제공주체ID*/
//            voReturnVal["RSC_PVSN_MBD_NM"];          /* 자원제공주체명*/
//            voReturnVal["RSC_PVSN_MBD_ADDR"];        /* 자원제공주체주소*/                
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID", voReturnVal["RSC_PVSN_MBD_ID"]);
            app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM", voReturnVal["RSC_PVSN_MBD_NM"]);
            
            /* 34.의뢰원천기관자원제공서비스ID RQST_SRC_INST_RSC_PRVSV_ID*/
//            voReturnVal["RSC_PRVSV_ID"]; /* 자원제공서비스ID
            app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", voReturnVal["RSC_PRVSV_ID"]);
            
            /* 35.처리자원제공서비스명 RQST_RSC_PRVSV_NM*/
//            voReturnVal["RSC_PRVSV_NM"]; /* 자원제공서비스명*/
            app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM", voReturnVal["RSC_PRVSV_NM"]);
            
//            voReturnVal["WLRSC_PRVSV_CLS_ID"];       /* 복지부자원제공서비스분류ID(자원분류체계)*/
//            voReturnVal["WLRSC_PRVSV_CNM"];          /* 복지부자원제공서비스분류명(자원분류체계)*/
//            voReturnVal["RSC_PRVSV_PGM_NM"];         /* 자원제공서비스프로그램명*/
//            voReturnVal["RSC_PRVSV_DC"];             /* 자원제공서비스설명*/
//            voReturnVal["RSC_PRVSV_BGNG_YMD"];       /* 자원제공서비스시작일자*/
//            voReturnVal["RSC_PRVSV_END_YMD"];        /* 자원제공서비스종료일자*/
//            voReturnVal["RSC_PVSN_SRV_TCD"];         /* 자원제공서비스유형코드*/
//            voReturnVal["RSC_PVSN_SRV_TNM"];         /* 자원제공서비스유형코드명*/
//            voReturnVal["RSC_PRVSV_OTM_YN"];         /* 자원제공서비스일회성여부*/
//            voReturnVal["RSC_PRVSV_SCD"];            /* 자원제공서비스상태코드*/
//            voReturnVal["RSC_PRVSV_SNM"];            /* 자원제공서비스상태명*/
//            voReturnVal["RSC_PVSN_SYS_DCD"];         /* 자원제공시스템구분코드*/
//            voReturnVal["RSC_PVSN_SYS_DNM"];         /* 자원제공시스템구분코드명*/            

            app.lookup("grpRqstAplyInfo1").redraw();
        }
    }, voInitValue); 
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_RQST_SRV_INST_NMClear(e){
    var sipb_RQST_SRV_INST_NM = e.control;
    
//    app.lookup("dsCAB120Save").setValue(0, "PRCS_RQST_INST_TYP_DTL_CD" , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_ID"     , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_PRCS_SRV_INST_NM"     , null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_SRC_INST_RSC_PRVSV_ID", null);
    app.lookup("dsCAB120Save").setValue(0, "RQST_RSC_PRVSV_NM"         , null);      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SRV_RQST_APLY_TCDSelectionChange(e){
    var cmb_SRV_RQST_APLY_TCD = e.control;
        
    var newVal    = cmb_SRV_RQST_APLY_TCD.value;   
        
    selectSrvRqstAplyTcd(newVal);
}


/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg_HOPE_SPRT_CD_LSTSelectionChange(e){
    var cbg_HOPE_SPRT_CD_LST = e.control;
    
    // 27. 희망지원코드목록 HOPE_SPRT_CD_LST ( 대상자의뢰시 필수, 원하는 지원코드를 ','로 구분하여 입력 지자체의뢰시 필수)
    // 27. 희망지원코드목록 HOPE_SPRT_CD_LST ( 서비스의뢰신청유형코드=> 대상자의뢰:001 일경우 필수)
    // 28. 희망지원기타내용 HOPE_SPRT_ETC_CN
    
    // 희망지원코드는 서비스의뢰신청유형코드가 '001:대상자의뢰' 일 경우 필수
    /*
     * 서비스의뢰신청유형코드가 '001:대상자의뢰' 일 경우 필수
        -원하는지원코드를 ‘,’ 로 구분하여 입력. 지자체로 의뢰시 필수
         서비스추천 사용할 경우 NULL
     */
    
    // 희망지원코드목록 HOPE_SPRT_CD_LST 기타일경우  ( 희망지원기타내용 : HOPE_SPRT_ETC_CN) 입력
    /*
    서비스의뢰신청유형코드가 '001:대상자의뢰' 일 경우 원하는지원구분코드에 '999(기타)'일때의 필수 내용
    */
    
    selectHopeSprtCdLst(cbg_HOPE_SPRT_CD_LST.values);
}

/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    var btnUpdate = e.control;
    
    fn_setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    doList(); 
}


/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(e){
    var btnSave = e.control;
    
 // 미지원/삭제 코드 선택 확인
     var bFlag = true;
     var sMsg  = "";
 
     var comList = AppUtil.getComponentList(app, "grpData", "combobox");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
     
     comList = AppUtil.getComponentList(app, "grpData", "radiobutton");
     for(var i=0; i<comList.length; i++) {
         var comObj = comList[i];
 
         var sText       = comObj.text;
         var sFiledLabel = comObj.fieldLabel;
 
         if(comObj.enabled && !comObj.readonly) {
             if(sText.indexOf('삭제') > -1 || sText.indexOf('미지원') > -1) {
                 bFlag = false;
 
                 if(ValueUtil.isNull(sMsg)) {
                     sMsg = sFiledLabel + "을(를) 확인해 주세요.";
                 } else {
                     sMsg = sMsg + "\n" + sFiledLabel + "을(를) 확인해 주세요.";
                 }
             }
         }
     }
 
     if(!bFlag) {
         util.Msg.alert(app, sMsg);
         return false;
     }  
    
    // 저장데이터셋 (서비스의뢰요청)
    var voDataSet = app.lookup("dsCAB120Save");
    
    // 대상자정보 필수체크
    var  sTrprFlnm    = voDataSet.getValue(0, "TRPR_FLNM");                      /* 1. 대상자명 TRPR_FLNM*/
    var  sTrprInfoNo  = voDataSet.getValue(0, "TRPR_INFO_NO");
    if (sTrprFlnm == null || sTrprFlnm == ""){
        var psTitle = "대상자정보";
        var psMsgId = "대상자정보팝업을 조회하여 대상자를 선택 바랍니다.";
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.setFocus(app, "sipb_TRPR_FLNM");
        }, psTitle);
        return false;
    }

    if (! util.validate(app, "sipb_TRPR_FLNM"))  return false;                    /* 1. 대상자명 TRPR_FLNM*/ 
    
    
    /* 2023-03-22 주민번호가 없는경우*/
    var sTrprRrno    = app.lookup("dsCAB120Save").getRowData(0).TRPR_RRNO;
    if(sTrprRrno == ''){
        
        /* 2023-03-07
         5. 대상자도로명우편번호
        우편번호로 법정동을 찾고, 법정동에서 행정동을 찾는데
        이걸로 어느 지자체에서 처리해야할지 기준이되는데, 
        대상자도로명주소, 대상자도로명상세주소가 데이터가 들어있으면 대상자도로명우편번호데이터를 넣어줘야 한다
         */
        var sZipCode    = app.lookup("dsCAB120Save").getRowData(0).TRPR_RDNM_ZIP;
        var sRdnmadr    = app.lookup("dsCAB120Save").getRowData(0).TRPR_RDNMADR;
        var sDtladr     = app.lookup("dsCAB120Save").getRowData(0).TRPR_RDNM_DTLADR;
    
        if('' != sRdnmadr || null != sRdnmadr){
            if('' == sZipCode || null == sZipCode){
                
                var psMsgId = '주민등록번호가 없는 대상자는 우편번호를 필수로 입력 바랍니다.';
                
                util.Msg.alert(app, psMsgId);
                return;            
            }
        }
    }
    
    // 의뢰일자 필수체크
    if (! util.validate(app, "dti_RQST_YMD"))  return false;                    /* 10. 의뢰일자 RQST_YMD*/  
       
    // 의뢰신청유형 필수체크
    if (! util.validate(app, "cmb_SRV_RQST_APLY_TCD")) return false;            /* 3. 서비스의뢰신청유형코드 SRV_RQST_APLY_TCD*/ 
    
    if (! util.validate(app, "grpRqstAplyInfo1"))  return false;                    /* 의뢰신청정보*/     
    
    // 의뢰신청유형 코드 ( 대상자의뢰 001 일경우 희망지원코드 필수 )
    var  sSrvRqstAplyTcd = voDataSet.getValue(0, "SRV_RQST_APLY_TCD");
    if ("001" == sSrvRqstAplyTcd){
        if (! util.validate(app, "cmb_HOPE_SPRT_CD_LST")) return false;         /* 27. 희망지원코드목록 HOPE_SPRT_CD_LST (콤마로 구분하여 다건을 입력)*/
        
    // 의뢰처리기관, 기관명 필수체크     
        /* 32. 의뢰처리서비스기관ID RQST_PRCS_SRV_INST_ID*/   
        /* 33. 의뢰처리서비스기관명 RQST_PRCS_SRV_INST_NM*/   
//        if (voDataSet.getValue(0, "RQST_PRCS_SRV_INST_ID") == "" || voDataSet.getValue(0, "RQST_PRCS_SRV_INST_NM") == ""){
//            var psTitle = "의뢰처리기관";
//            var psMsgId = "의뢰처리기관팝업을 조회하여 의뢰처리기관을 선택 바랍니다.";
//            
//            util.Msg.alert(app, psMsgId, null, function(){
////                util.Control.setFocus(app, "comSearchInput_RQST_SRV_INST_NM");                
//            }, psTitle);
//            return false;            
//        }                              
    }
    // 의뢰신청유형 코드 ( 서비스의뢰 002 일경우 필수컬럼은 아니나 서비스의뢰시 필수로 넣음(요청X) )    
    if ("002" == sSrvRqstAplyTcd){
        
    // 의뢰자원제공서비스ID, 의뢰서비스명 필수체크
        /* 34. 의뢰자원제공서비스ID RQST_SRC_INST_RSC_PRVSV_ID*/
        /* 35. 의뢰자원제공서비스명 (화면 : 의뢰처리서비스명) RQST_RSC_PRVSV_NM*/
        if (voDataSet.getValue(0, "RQST_SRC_INST_RSC_PRVSV_ID") == "" || voDataSet.getValue(0, "RQST_RSC_PRVSV_NM") == ""){
            var psTitle = "의뢰서비스명";
            var psMsgId = "의뢰서비스팝업을 조회하여 의뢰서비스를 선택 바랍니다.";
            
            util.Msg.alert(app, psMsgId, null, function(){
//                util.Control.setFocus(app, "comSearchInput_RQST_RSC_PRVSV_NM");                
            }, psTitle);
            return false;             
        }
        
        /* 36. 의뢰신청서비스시작일자 (화면 : 제공기간) PRCS_INST_SRV_BGNG_YMD*/
        /* 37. 의뢰신청서비스종료일자 (화면 : 제공기간) PRCS_INST_SRV_END_YMD*/        
        if (voDataSet.getValue(0, "RQST_APLY_SRV_BGNG_YMD") == "" || voDataSet.getValue(0, "RQST_APLY_SRV_END_YMD") == ""){
            var psTitle = "의뢰서비스시작일자";
            var psMsgId = "의뢰서비스일자를 입력 바랍니다.";
            
            util.Msg.alert(app, psMsgId, null, function(){
                util.Control.setFocus(app, "dti_RQST_APLY_SRV_BGNG_YMD");                
            }, psTitle);
            return false;            
        }    
    }
    
    // 의뢰기관 및 담당자 필수체크
    if (! util.validate(app, "ipb_RQST_INST_PIC_FLNM"))  return false;          /* 11. 담당자성명 RQST_INST_PIC_FLNM*/     
    if (! util.validate(app, "ipb_RQST_INST_PIC_TELNO")) return false;          /* 12. 담당자전화번호 RQST_INST_PIC_TELNO*/    
    
    /* 담당자 소견 및 상담내용 */
    var  sClntDscsnOpinCn  = app.lookup("dsCAB120Save").getValue(0, "CLNT_DSCSN_OPIN_CN");
    if (sClntDscsnOpinCn == null || sClntDscsnOpinCn == ""){
        var psTitle = "담당자 소견 및 상담내용";
        var psMsgId = "담당자 소견내용을 입력 바랍니다.";
        util.Msg.alert(app, psMsgId, null, function(){
            util.Control.setFocus(app, "cmnAutoHeightTextarea_CLNT_DSCSN_OPIN_CN");
        }, psTitle);
        return false;        
    }
    
   // 의뢰일자 기간 체크 
    var startDate = app.lookup("dti_RQST_APLY_SRV_BGNG_YMD").value;
    var endDate   = app.lookup("dti_RQST_APLY_SRV_END_YMD").value;
    if (startDate != "" && endDate != ""){
        var boReturnVal = dataRangeChk_fn(startDate, endDate);
        
        if (false == boReturnVal) return false;
    }

    util.Msg.confirm(app, "서비스의뢰요청 등록 하시겠습니까?", null, function(){
        // CRM-M001
        doSave();
    }, function(){
        
    }, "서비스의뢰접수요청");     
}

/*
 * "닫기" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(e){
    var btnClose = e.control;
    
    /* 2022-12-06 YOO.CHI.HOON 
     * 1. 팝업
        ==> 닫기버튼 추가. 닫기버튼의 위치는 팝업 하단 맨 오른쪽
       2. 목록에서 등록 및 상세 탭
        ==> 목록에서 등록 및 상세탭으로 들어갈시 같은 탭에서 동작하는건 오른쪽 맨 하단에 목록 버튼 추가
        ==> 등록 및 상세탭이 별도로 열리는 화면은 닫기버튼을 화면 하단 맨 오른쪽 위치
     */
    if(app.getRootAppInstance().hasAppMethod("getMenuPath")){
            var voMenuInfo = util.Auth.getMenuInfo(app);
        
            var vsCallPage = voMenuInfo.get("URL_ADDR");
            
            vsCallPage = vsCallPage.replace(".clx", "");
            
            var mdiCn = app.getRootAppInstance().lookup("mdiCn");
            var vcFindItem = mdiCn.findItemWithAppID(vsCallPage);
            mdiCn.close(vcFindItem);
    }    
}

/*
 * "Button" 버튼(btn_linkRqstSrvcInq)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn_linkRqstSrvcInqClick(e){
    var btn_linkRqstSrvcInq = e.control;
    
         // 복지부공유자원서비스 ID조회
        var voInitValue = {"RQST_SRV_INST_ID" : instNo, 
                           "SELECT_BTN" : "Y"
                    
        };    /* 의뢰서비스기관ID*/ 
        util.Dialog.open(app, "app/itgcm/bizcmmns/outsd/linkRqstSrvcInq", "복지부공유자원 검색", 1160, 760, function(e){
            var dialog      = e.control;
            var voReturnVal = dialog.returnValue;

            if(!ValueUtil.isNull(voReturnVal)){
                
                util.Control.redraw(app, "grpRqstAplyInfo1");
            }
        }, voInitValue);    
}

/*
 * "대상자정보" 버튼(btnTrprInsertRead)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertReadClick(e){
    var btnTrprInsertRead = e.control;
    
    var voDataSet = app.lookup("dsCAB120Save");
    
    if(! voDataSet.getBoolean(0, "TRPR_INFO_NO")){
        
        var psTitle = "대상자정보";
        var psMsgId = "확인할 대상자명이 확인 되지 않습니다.\n대상자를 선택 후 조회 해주시기 바랍니다.";
        
        util.Msg.alert(app, psMsgId, null, function(){
            
        }, psTitle);
        return false;
    }      
    
    var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile  = "대상자 정보"
    var type         = "READ";  // 화면속성 설정 
    
    if(sEsbStatus == "S" || sEsbStatus == "Y"){
        type = "READ_ONLY"
    }
    var voInitValue   = {"type" : type,
                         "TRPR_INFO_NO" : voDataSet.getValue(0, "TRPR_INFO_NO")
                        };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
            
            app.lookup("dsCAB120Save").setValue(0, "TRPR_INFO_NO"       , voReturnVal["TRPR_INFO_NO"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_FLNM"          , voReturnVal["TRPR_NM"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_RRNO_SEX_CD"   , voReturnVal["SXDC_SE_CD"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_PRVC_PVAGR_YN" , voReturnVal["PRVC_PVSN_AGRE_YN"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_MPNO"          , voReturnVal["MBL_TELNO"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_TELNO"         , voReturnVal["TRPR_TELNO"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_BRDT"          , voReturnVal["TRPR_BRTH_YMD"]);

            app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_ZIP"      , voReturnVal["TRPR_RDNM_ZIP"]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNMADR"       , voReturnVal["TRPR_RDNMADR "]);
            app.lookup("dsCAB120Save").setValue(0, "TRPR_RDNM_DTLADR"   , voReturnVal["TRPR_RDNM_DTLADR "]);
            
//            util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
//            util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
//            util.Control.setValue(app, "cmb_TRPR_RRNO_SEX_CD", voReturnVal["SXDC_SE_CD"]);
//            util.Control.setValue(app, "rdb_TRPR_PRVC_PVAGR_YN", voReturnVal["PRTCR_NM"]);
//            util.Control.setValue(app, "opt_TRPR_MPNO", voReturnVal["TRPR_BRTH_YMD"]);
//            util.Control.setValue(app, "opt_TRPR_TELNO", voReturnVal["TRPR_BRTH_YMD"]);
//            util.Control.setValue(app, "dti_TRPR_BRDT", voReturnVal["TRPR_BRTH_YMD"]);

        app.lookup("grpTrprInfo1").redraw();
        }
        
    }, voInitValue);      
}
