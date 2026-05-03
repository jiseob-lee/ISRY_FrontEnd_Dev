/************************************************
 * @파일명 : linkOutsdMmaRqstRcptPrcs.js
 * @프로그램명 :  
 * @작성자 : Yoo.Chi.Hoon
 * @작성일자: 2022. 9. 28. 오전 9:15:17
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

var vsSysMenuNo   = app.getRootAppInstance().lookup("cmbUserWork").value; // 시스템메뉴번호
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat); // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD"); // 오늘일자(YYYYMMDD)

var userId        = util.Auth.getUserInfo(app, "USER_ID");         // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");         // 사용자명
var userNo        = util.Auth.getUserInfo(app, "ENFSN_NO");         // 사용자종사자번호
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS"); // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD").replace(",", "").replace(",", ""); // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");       // 단위업무
var sWrdTelNo     = (util.Auth.getUserInfo(app, "WRD_TELNO")) == null ? "" : (util.Auth.getUserInfo(app, "WRD_TELNO").replace("-", "").replace("-", ""));
var sMblNo        = (util.Auth.getUserInfo(app, "MOBILE"))    == null ? "" : (util.Auth.getUserInfo(app, "MOBILE").replace("-", "").replace("-", ""));

var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO"); // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM"); // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO"); // 기관 번호

var sProbmStss    = ["PROBM_STTS_LCLAS_SE_CD", "PROBM_STTS_MLSFC_SE_CD", "PROBM_STTS_SCLAS_SE_CD", "PROBM_CAS_LCLAS_SE_CD", "PROBM_CAS_SCLAS_SE_CD"];

var sEsbStatus     = "";        // 연계상태
var sRrnoValYn     = "";        // 주민번호값 여부

//=================================================================================
// [Function]
//=================================================================================

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        
        app.lookup("dsCAA100").insertRowData(0);    /* 신규row추가*/
        
        // 서비스의뢰접수결과 CAB100 주민번호 여부 확인 
        var sTrprRrno      = app.lookup("dsCAA130").getValue(0, "TRPR_RRNO");             /* 대상자주민등록번호*/
        var sTrprRrnoEncpt = app.lookup("dsCAA130").getValue(0, "TRPR_RRNO_ENCPT");       /* 대상자주민등록번호암호화*/     
        // 주민번호가 들어온경우 (단 주민번호는 필수가 아님)
        if (rrnoValChk(sTrprRrno) == "Y"){
            app.lookup("dsCAA100").setValue(0, "TRPR_BRTH_YMD" , rrnoBrdtChk(sTrprRrno));      /* 생년월일 */
            app.lookup("dsCAA100").setValue(0, "SXDC_SE_CD"    , rrnoSxdcChk(sTrprRrno));      /* 성별*/
            app.lookup("dsCAA100").setValue(0, "TRPR_RRNO"     , sTrprRrno);                   /* 주민등록번호*/
        }         
        
         // 서비스의뢰접수결과 dsCAA100 연계상태    
         sEsbStatus = app.lookup("dsCAA130").getValue(0, "CAA100_ESB_STATUS");            
         if (sEsbStatus != null){
             sEsbStatus = sEsbStatus.toUpperCase();
         }
        /* 서비스의뢰접수결과 등록여부*/
         if (sEsbStatus == "" || sEsbStatus == null){
             
            app.lookup("dsCAA100").setValue(0, 'SRVC_RQST_APLY_NO'     , app.lookup("dsCAA130").getRow(0).getValue("SRVC_RQST_APLY_NO"));
            app.lookup("dsCAA100").setValue(0, 'UNT_TASKWK_SE_CD'      , app.lookup("dsCAA130").getRow(0).getValue("UNT_TASKWK_SE_CD"));
            app.lookup("dsCAA100").setValue(0, 'RQST_PRCS_SRVC_INST_NO', app.lookup("dsCAA130").getRow(0).getValue("INST_NO"));
            app.lookup("dsCAA100").setValue(0, 'RQST_PRCS_SRVC_INST_NM', app.lookup("dsCAA130").getRow(0).getValue("INST_NM"));
            app.lookup("dsCAA100").setValue(0, 'TRPR_NM'               , app.lookup("dsCAA130").getRow(0).getValue("TRPR_NM"));
            app.lookup("dsCAA100").setValue(0, 'PRCS_YMD'         , vsToday);
            app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_NM'      , userNm);
            app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_NO'      , enfsnNo);
            app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_TELNO'   , sWrdTelNo);
            app.lookup("dsCAA100").setValue(0, 'PIC_MOBILE'       , sMblNo);
             
            }else if (sEsbStatus == "N" || sEsbStatus == "Y" || sEsbStatus == "S"){
                var grpLotForm = app.lookup("grpRqstRcptResult1").getLayout();
                
                util.Submit.send(app, "subCAA100", function(pbSuccess) {
                    
                    var sRcptSeCd      = app.lookup("dsCAA100").getRow(0).getValue("RCPT_SE_CD");       /* 접수구분코드*/
                    var sProbmCasEtcCn = app.lookup("dsCAA100").getRow(0).getValue("PROBM_CAS_ETC_CN"); /* 문제상태 원인및 기타*/
                    
                    if(sProbmCasEtcCn != ''){
                        grpLotForm.setRowVisible(4, true);                       
                    }

                    if(sRcptSeCd == '30'){
                        grpLotForm.setRowVisible(2, true);                       
                        grpLotForm.setRowVisible(3, false);                       
                        grpLotForm.setRowVisible(4, false);
                        
                        app.lookup("dti_PRCS_YMD").value = app.lookup("dsCAA100").getRow(0).getValue("PRCS_YMD").toString();
                        app.lookup("opt_PRCS_YMD").value = '반려일자';                       
                    }
                    if(sRcptSeCd == '21'){
                        grpLotForm.setRowVisible(2, false);                       
                        grpLotForm.setRowVisible(3, true);                       
//                        grpLotForm.setRowVisible(4, true);                   
        
                        app.lookup("dti_PRCS_YMD").value = app.lookup("dsCAA100").getRow(0).getValue("RQST_PRCS_YMD");
                        app.lookup("opt_PRCS_YMD").value = '접수일자';                        
                    }
                    
                    /* 등록된 종사자와 접속된 종사자가 다른경우 재셋팅 */
                    var sPicNo = app.lookup("dsCAA100").getRow(0).getValue("PRCS_PIC_NO");
                    var sPicNm = app.lookup("dsCAA100").getRow(0).getValue("PRCS_PIC_NM");
                        
                    if(sPicNm != userNm){
                        app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NO" , instNo);
                        app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NM" , instNm);
                        app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_NM'            , userNm);
                        app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_NO'            , enfsnNo);
                        app.lookup("dsCAA100").setValue(0, 'PRCS_PIC_TELNO'         , sWrdTelNo);
                        app.lookup("dsCAA100").setValue(0, 'PIC_MOBILE'             , sMblNo);                        
                        app.lookup("dsCAA100").setValue(0, 'UNT_TASKWK_SE_CD'       , untTaskwk);                        
                    }else{
                                                
                    }
                    
                });                
            }
            
            // 화면 readOnly, 하단버튼 Visible 설정        
            setDtlCrud("READ");
        }        
    });
}

/**
 * 데이터 저장
 */
function doSave(){

	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){

           var sSrvcRqstAplyNo =  app.lookup("subSave").getMetadata("SRVC_RQST_APLY_NO");
           var sEsbSeq         =  app.lookup("subSave").getMetadata("ESB_SEQ");
           
//           app.lookup("dmSearch").setValue("SRVC_RQST_APLY_NO", sSrvcRqstAplyNo);
//           app.lookup("dmSearch").setValue("ESB_SEQ", sEsbSeq);
           
			doList("save");
		}
	});
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function setDtlCrud(psType) {
    
//    console.log("setDtlCrud.psType=[" + psType + "]");
    
    if(psType != "UPDATE"){
        
        fn_callCommCd();
        
    }

    if (psType == "READ") {
        
        msCrudType = "READ";
        
        // 연계상태
        if (sEsbStatus == "S"){
            util.Control.setReadOnly(app, true  , ["grpRqstRcptResult"]);
            util.Control.setVisible(app,  false , ["btnSave", "btnUpdate", "btnRestore"]); // 저장, 수정, 취소
            
        }else if (sEsbStatus == "N" || sEsbStatus == "Y"){
            
            util.Control.setReadOnly(app, true , ["grpRqstRcptResult"]);
            util.Control.setVisible(app,  true  , ["btnUpdate"]); // 수정          
            util.Control.setVisible(app,  false , ["btnSave", "btnRestore"]); // 저장, 취소   
                   
        }else if (sEsbStatus == "" || sEsbStatus == null){
            util.Control.setVisible(app,  true  , ["btnSave"]); // 저장          
        }        
        
    } else {

        if (psType == "CREATE") {            
            msCrudType = "CREATE";
            
        } else if (psType == "UPDATE") {            
            msCrudType = "UPDATE";
            
            util.Control.setVisible (app, true , ["btnSave"  , "btnRestore"]);
            util.Control.setVisible (app, false, ["btnUpdate", "btnDelete"]);
            
            
        }

        util.Control.setReadOnly(app, false , ["grpRqstRcptResult"]);

    }

    util.Control.redraw(app, "grpData");

}

/**
 * 서비스의뢰접수 주민번호 값 여부에 따라 서비스접수 결과 저장시 성별 선택여부를 위하여 값 여부를 확인함
 * <필수체크요망>
 * @param {String} rrnoVal
 */
function rrnoValChk(rrnoVal){

    /* 서비스의뢰접수 주민번호 여부(주민번호는 필수가 아님)*/
    // 대상자주민번호가 필수가 아니기 때문에 주민번호가 들어오지 않을 경우 서비스의뢰접수결과 저장시 성별을 선택해야하기위해 각각 readOnly 설정
    // 주민번호가 들어올경우는 주민번호 7번째 자리로 남,여 성별 구분하여 설정         
    if (! ValueUtil.isNull(rrnoVal) || rrnoVal != "") {
        sRrnoValYn = "Y";
    }else if(ValueUtil.isNull(rrnoVal) || rrnoVal == ""){
        sRrnoValYn = "N";
    }
    return  sRrnoValYn;   
} 

/** 주민번호에서 성별을 확인하여 성별코드 return (공통코드[남자 : M , 여자 : F])
 * 주민번호 7번째 자리 정리해드립니다.
    1 : 1900~1999년도 태어남 남자, 내국인
    2 : 1900~1999년도 태어남 여자, 내국인
    3 : 2000년대출생자 남자, 내국인
    4 : 2000년대출생자 여자, 내국인
    5 : 1900~1999년도 태어남 남자, 외국인
    6 : 1900~1999년도 태어남 여자, 외국인
    7 : 2000년대출생자 남자, 외국인
    8 : 2000년대출생자 여자, 외국인
 * @param {String} rrnoVal
 */
function rrnoSxdcChk(rrnoVal){

    if ( ValueUtil.isNull(rrnoVal) ) return false;
    var vcSxdcCd = "";
    
    // 주민번호 7번째 자리 
    var iSxdcNum = Number(rrnoVal.charAt(6));
    switch(iSxdcNum){
        case 1 : case 3 : case 5 : case 7 :
            vcSxdcCd = "M";
            break;
        case 2 : case 4 : case 6 : case 8 : 
            vcSxdcCd = "F";
            break;   
    }
    return vcSxdcCd;
}

/** 주민번호에서 생년월일을 확인하여 생년월일 8자리 return
 * @param {String} rrnoVal
 */
function rrnoBrdtChk(rrnoVal){

    if ( ValueUtil.isNull(rrnoVal) ) return false;
    var trprBrdt = "";
    var year     =  0;
    
    var iRrnoBrdtNum = Number(rrnoVal.substring(0, 6));        // 생년월일 6자리
    var iSxdcNum     = Number(rrnoVal.charAt(6));              // 성별구분
    
    switch(iSxdcNum){
         // 1900년 ~ 1999년
        case 1 : case 2 : case 5 : case 6 :
            year = 19;
            break;
        // 2000년대    
        case 3 : case 4 : case 7 : case 8 : 
            year = 20;
            break;
    }
    trprBrdt = year + iRrnoBrdtNum.toString();

    return trprBrdt;
}


/**
 * 공통코드
 */
function fn_callCommCd() {
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subOnload", function(pbSuccess){
        if(pbSuccess){
            
        // 단위업무구분코드 
        var uniCodeArr = [];
        var voDsYngbgs = app.lookup("dsYNGBGS_STTS_LCLAS_SE_CD");
        for (var idx = 0; idx < voDsYngbgs.getRowCount(); idx++){
                var uniCode = voDsYngbgs.getRowData(idx).ADDTNG_MNG_VALUE2;
                uniCodeArr.push(uniCode);
        }
        if (uniCodeArr.indexOf(untTaskwk) >= 0) {
            voDsYngbgs.setFilter("getValue('ADDTNG_MNG_VALUE2') == '" + untTaskwk + "'");
        } else if (uniCodeArr.indexOf(untTaskwk) == -1) {
            
            voDsYngbgs.setFilter("getValue('ADDTNG_MNG_VALUE2') == '" + "" + "'");
        }
            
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
            util.Control.redraw(app, "grpData");            

        }
    });     
    
}

/**
 * 문제상태및원인분류코드 상위분류 선택시 하위 분류가 없는경우 비활성화 처리 
 * @param {Number} vsNewVal 선택한 분류콤보박스 value
 * @param {String} codeId 선택한 분류 공통코드 아이디
    PROBM_STTS_LCLAS_SE_CD 문제상태대분류
    PROBM_STTS_MLSFC_SE_CD 문제상태중분류
    PROBM_STTS_SCLAS_SE_CD 문제상태소분류
    PROBM_CAS_LCLAS_SE_CD  문제원인대분류
    PROBM_CAS_SCLAS_SE_CD  문제원인소분류
 */
function selectProbmSection(vsNewVal, CodeId) {
    
    // param Null 일경우 return false
    if (ValueUtil.isNull(vsNewVal)) return false;
    if (ValueUtil.isNull(CodeId))   return false;
    
    // 상위코드 선택여부 체크
    //comboSelectUpCmmnsCheck(CodeId);
    
    // 문제상태대분류, 문제원인대/소분류 기타(입력 선택시)
    comboEtcValueCheck(CodeId);
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    
    // 문제상태대분류
    if (CodeId == "PROBM_STTS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv2.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv2.putValue("");
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제상태중분류
    } else if (CodeId == "PROBM_STTS_MLSFC_SE_CD") {
        // 중분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv3.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
       
          /* 2023-01-18 필터링주석 원인의 경우는 학업중단, 가출인 경우에만 원인 선택*/       
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        
        // 중분류 변경시 하위 콤보 초기화
        vcCmbProbmLv3.putValue("");
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제상태소분류
    } else if (CodeId == "PROBM_STTS_SCLAS_SE_CD") {
        // 소분류 선택에 따른 하위 콤보 값 필터링
//        vcCmbProbmLv4.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
//        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 소분류 변경시 하위 콤보 초기화
        vcCmbProbmLv4.putValue("");
        vcCmbProbmLv5.putValue("");

        // 문제원인대분류
    } else if (CodeId == "PROBM_CAS_LCLAS_SE_CD") {
        // 대분류 선택에 따른 하위 콤보 값 필터링
        vcCmbProbmLv5.setFilter("(label.indexOf('삭제') < 0 && label.indexOf('미지원') < 0) && (value == '' || getValue('UP_CMMNS_CD_VALUE') =='" + vsNewVal + "')");
        // 대분류 변경시 하위 콤보 초기화
        vcCmbProbmLv5.putValue("");
    }
    
    // 하위분류 콤보박스 rowCount 개수 확인
    var rowCnt = [vcCmbProbmLv2.getItemCount(), vcCmbProbmLv3.getItemCount(), vcCmbProbmLv4.getItemCount(), vcCmbProbmLv5.getItemCount()];
    rowCnt.forEach(function(rowCnt, idx) {
//        console.log("rowCnt[" + idx + "]= " + rowCnt + "");
        
        // 하위분류가 유무 여부 체크
        if (rowCnt  >= 1) {
            /* 하위분류 있음 */
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, true, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, true, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        } else {
            switch (idx) {
                case 0:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_MLSFC_SE_CD");
                    break;
                case 1:
                    util.Control.setEnable(app, false, "cmb_PROBM_STTS_SCLAS_SE_CD");
                    break;
                case 2:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_LCLAS_SE_CD");
                    break;
                case 3:
                    util.Control.setEnable(app, false, "cmb_PROBM_CAS_SCLAS_SE_CD");
                    break;
            }
        }
    });
}

/**
 * 하위분류 미선택 후 호출화면으로 돌아가기 위해 선택 누를시 미선택 하위분류 체크 Alert
 */
function comboSelectCheck(){
    
    // 문제상태및원인 분류 콤보박스
    var vcCmbProbmLv1 = app.lookup("cmb_PROBM_STTS_LCLAS_SE_CD");
    var vcCmbProbmLv2 = app.lookup("cmb_PROBM_STTS_MLSFC_SE_CD");
    var vcCmbProbmLv3 = app.lookup("cmb_PROBM_STTS_SCLAS_SE_CD");
    var vcCmbProbmLv4 = app.lookup("cmb_PROBM_CAS_LCLAS_SE_CD");
    var vcCmbProbmLv5 = app.lookup("cmb_PROBM_CAS_SCLAS_SE_CD");
    // 문제원인 기타내용 인풋박스
    var vcInputEtc    = app.lookup("ipb_PROBM_CAS_ETC_CN");
    var vcGrdFomLot   = app.lookup("grpRqstRcptResult1").getLayout();      
    var bolInputEtc   = vcGrdFomLot.isRowVisible(6);        // 문제원인기타 입력 input 가시성 여부 
    var vcEctVal      = app.lookup("dsDetail").getValue(0, "PROBM_CAS_ETC_CN");
    
    if (vcCmbProbmLv1.enabled == true && vcCmbProbmLv1.value == "" || vcCmbProbmLv1.value == null) {
        util.Msg.alert(app, "문제상태대분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "문제상대중분류구분");
    } else if (vcCmbProbmLv2.enabled == true && vcCmbProbmLv2.value == "" || vcCmbProbmLv2.value == null) {
        util.Msg.alert(app, "문제상태중분류를 선택 바랍니다.", null, function() {
                util.Control.setFocus(app, "cmb_PROBM_STTS_MLSFC_SE_CD");
        }, "문제상태중분류구분");
    } else if(vcCmbProbmLv3.enabled == true && vcCmbProbmLv3.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "문제상태소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_STTS_SCLAS_SE_CD");
        }, "문제상태소분류구분");
    } else if(vcCmbProbmLv4.enabled == true  && vcCmbProbmLv4.value == "" || vcCmbProbmLv4.value == null) {
        util.Msg.alert(app, "문제원인대분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_LCLAS_SE_CD");
        }, "문제원인대분류구분");
    } else if(vcCmbProbmLv5.enabled == true  && vcCmbProbmLv5.value == "" || vcCmbProbmLv5.value == null) {
        util.Msg.alert(app, "문제원인소분류를 선택 바랍니다.", null, function() {
            util.Control.setFocus(app, "cmb_PROBM_CAS_SCLAS_SE_CD");
        }, "문제원인소분류구분");
    } else if ( bolInputEtc ){
     if (vcEctVal == "" || vcEctVal == null){
        util.Msg.alert(app, "문제원인 기타내용을 입력 바랍니다.", null, function() {
            util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
        }, "문제원인기타");  
       }else{
           return true;
       }
    }else {
        return true;
    }
}

function comboEtcValueCheck(CodeId) {
    
    if (ValueUtil.isNull(CodeId)) return false;
    
    var vcGrdProbmFormLot  = app.lookup("grpRqstRcptResult1").getLayout(); // 프리폼 레이아웃
    var dsCAA100           = app.lookup("dsCAA100");              // dataSet
    
    var vcCmbLv1Val = dsCAA100.getValue(0, "PROBM_STTS_LCLAS_SE_CD");
    var vcCmbLv2Val = dsCAA100.getValue(0, "PROBM_STTS_MLSFC_SE_CD");
    var vcCmbLv3Val = dsCAA100.getValue(0, "PROBM_STTS_SCLAS_SE_CD");
    var vcCmbLv4Val = dsCAA100.getValue(0, "PROBM_CAS_LCLAS_SE_CD");
    var vcCmbLv5Val = dsCAA100.getValue(0, "PROBM_CAS_SCLAS_SE_CD");
    
    var dsProbmSttsLclasSeCd = app.lookup("dsPROBM_STTS_LCLAS_SE_CD");
    var dsProbmSttsMlsfcSeCd = app.lookup("dsPROBM_STTS_MLSFC_SE_CD");
    var dsProbmSttsSclasSeCd = app.lookup("dsPROBM_STTS_SCLAS_SE_CD");
    var dsProbmCasLclasSeCd  = app.lookup("dsPROBM_CAS_LCLAS_SE_CD");
    var dsProbmCasSclasSdCd  = app.lookup("dsPROBM_CAS_SCLAS_SE_CD");
    
//    console.log("코드아이디=[" + CodeId + "]");
    switch (CodeId) {
        case "PROBM_STTS_LCLAS_SE_CD": // 문제상태대분류
            var arrCmbLv1Val    = [];
            var arrCmbLv1EtcVal = [];
            
            dsProbmSttsLclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsLclasSeCd, idx) {
                var valueNm = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsLclasSeCd.CMMNS_CD_VALUE;
                if (valueNm == "기타") {
                    arrCmbLv1EtcVal.push(value);
                } else {
                    arrCmbLv1Val.push(value);
                }
            });
            for (var i = 0; i < arrCmbLv1Val.length; i++) {
                if (arrCmbLv1EtcVal[i] == vcCmbLv1Val) {
                    vcGrdProbmFormLot.setRowVisible(4, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv1Val[i] == vcCmbLv1Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(4, false);
                }
            }            
            break;

        case "PROBM_STTS_MLSFC_SE_CD": // 문제상태중분류
            var arrCmbLv2Val    = [];
            var arrCmbLv2EtcVal = [];
            
            dsProbmSttsMlsfcSeCd.getRowDataRanged().forEach(function(dsProbmSttsMlsfcSeCd, idx) {
                var valueNm = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsMlsfcSeCd.CMMNS_CD_VALUE;
                
                // 기타 다건일 경우
                if (valueNm == "기타") {
                    arrCmbLv2EtcVal.push(value);
                } else {
                    arrCmbLv2Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv2Val.length; i++) {
                if (arrCmbLv2EtcVal[i] == vcCmbLv2Val) {
                    vcGrdProbmFormLot.setRowVisible(4, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv2Val[i] == vcCmbLv2Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(4, false);
                }
            }
            break;

        case "PROBM_STTS_SCLAS_SE_CD": // 문제상태소분류
            var arrCmbLv3Val    = [];
            var arrCmbLv3EtcVal = [];
            
            dsProbmSttsSclasSeCd.getRowDataRanged().forEach(function(dsProbmSttsSclasSeCd, idx) {
                
                var valueNm = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmSttsSclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv3EtcVal.push(value);
                } else {
                    arrCmbLv3Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv3Val.length; i++) {
                if (arrCmbLv3EtcVal[i] == vcCmbLv3Val) {
                    vcGrdProbmFormLot.setRowVisible(4, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv3Val[i] == vcCmbLv3Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(4, false);
                }
            }
            break;

        case "PROBM_CAS_LCLAS_SE_CD": // 문제원인대분류
            var arrCmbLv4Val    = [];
            var arrCmbLv4EtcVal = [];
            
            dsProbmCasLclasSeCd.getRowDataRanged().forEach(function(dsProbmCasLclasSeCd, idx) {
                
                var valueNm = dsProbmCasLclasSeCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasLclasSeCd.CMMNS_CD_VALUE;
                
                if (valueNm == "기타") {
                    arrCmbLv4EtcVal.push(value);
                } else {
                    arrCmbLv4Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv4Val.length; i++) {
                if (arrCmbLv4EtcVal[i] == vcCmbLv4Val) {
                    vcGrdProbmFormLot.setRowVisible(4, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv4Val[i] == vcCmbLv4Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(4, false);
                }
            }
            break;

        case "PROBM_CAS_SCLAS_SE_CD": // 문제원인소분류
            var arrCmbLv5Val    = [];
            var arrCmbLv5EtcVal = [];

            dsProbmCasSclasSdCd.getRowDataRanged().forEach(function(dsProbmCasSclasSdCd, idx) {

                var valueNm = dsProbmCasSclasSdCd.CMMNS_CD_VALUE_NM.substr(0, 2);
                var value   = dsProbmCasSclasSdCd.CMMNS_CD_VALUE;

                if (valueNm == "기타") {
                    arrCmbLv5EtcVal.push(value);
                } else {
                    arrCmbLv5Val.push(value);
                }
            });
            
            for (var i = 0; i < arrCmbLv5Val.length; i++) {
                if (arrCmbLv5EtcVal[i] == vcCmbLv5Val) {
                    vcGrdProbmFormLot.setRowVisible(4, true);
                    util.Control.setFocus(app, "ipb_PROBM_CAS_ETC_CN");
                } else if (arrCmbLv5Val[i] == vcCmbLv5Val) {
                    util.Control.reset(app, "ipb_PROBM_CAS_ETC_CN");
                    vcGrdProbmFormLot.setRowVisible(4, false);
                }
            }
            break;
            
        default : 
            break;
    }
}


//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    

    /**
     * 병무청 연계는 ('U01', 'U02', 'U04', 'U09') 
     * 지자체안전망, 청소년상담복지센터, 청소년쉼터, 이주배경청소년지원
     */


}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){

    if (e.property == "type") {
        if (e.newValue == "READ") {
            
        } else if (e.newValue == "CREATE") {
            setDtlCrud("CREATE");
        }
    } else if (e.property == "data") {
       
       /* 2023-04-19 키값 load로 변경*/
//       console.log(e.newValue);
       
        // rowData PK로 서비스의뢰 접수정보 조회
        app.lookup("dmSearch").build(e.newValue);       
        // 서비스의뢰신청번호 : SRVC_RQST_APLY_NO 상세조회
        doList();       
    }    

       /* 2023-04-19 아래 이전 프로퍼티체인지 셋팅 소스*/
//    if (e.property == "type") {
//        if (e.newValue == "READ") {
//            setDtlCrud("READ");
//
//        } else if (e.newValue == "CREATE") {
//            
//            setDtlCrud("CREATE");
//        }
//    } else if (e.property == "data") {        
//        var dsDetail  = app.lookup("dsDetail");
//        var initValue = app.getAppProperty("data");
//        if (null != initValue) {
//            dsDetail.insertRow(0);
//            dsDetail.setValue(0, "SRVC_RQST_APLY_NO"  , initValue["SRVC_RQST_APLY_NO"]); // 서비스의뢰신청번호
//            dsDetail.setValue(0, "TRPR_RRNO"          , initValue["TRPR_RRNO"]);         // 대상자 주민등록번호
//            dsDetail.setValue(0, "TRPR_NM"            , initValue["TRPR_NM"]);           // 대상자명
//            dsDetail.setValue(0, "TRPR_TELNO"         , initValue["TRPR_TELNO"]);        // 대상자 전화번호
//            dsDetail.setValue(0, "TRPR_MBL_TELNO"     , initValue["TRPR_MBL_TELNO"]);    // 대상자 휴대전화번호
//            dsDetail.setValue(0, "TRPR_ROAD_NM_ZIP"   , initValue["TRPR_ROAD_NM_ZIP"]);  // 대상자 도로명 우편번호
//            dsDetail.setValue(0, "TRPR_ROAD_NM_ADDR"  , initValue["TRPR_ROAD_NM_ADDR"]); // 대상자 도로명 주소
//            dsDetail.setValue(0, "TRPR_ROAD_NM_DADDR" , initValue["TRPR_ROAD_NM_DADDR"]);// 대상자 도로명 상세주소
//            dsDetail.setValue(0, "DEPT_NM"            , initValue["DEPT_NM"]);           // 의뢰부서명
//            dsDetail.setValue(0, "UNT_TASKWK_SE_CD"   , initValue["UNT_TASKWK_SE_CD"]);  // 단위업무구분코드
//            dsDetail.setValue(0, "INST_NO"            , initValue["INST_NO"]);           // 의뢰대상기관(처리를 바라는 기관)
//            dsDetail.setValue(0, "INST_NM"            , initValue["INST_NM"]);           // 의뢰대상기관(처리를 바라는 기관)
//            dsDetail.setValue(0, "CLNT_DSCSN_OPIN_CN" , initValue["CLNT_DSCSN_OPIN_CN"]);// 서비스의뢰 신청기관 담당자 의견내용 
//            dsDetail.setValue(0, "RQST_YMD"           , initValue["RQST_YMD"]);          // 의뢰일자
//            dsDetail.setValue(0, "PRCS_PIC_TELNO"          , initValue["PRCS_PIC_TELNO"]);         // 담당자연락처
//            dsDetail.setValue(0, "RQST_PIC_NM"        , initValue["RQST_PIC_NM"]);       // 의뢰담당자
//            dsDetail.setValue(0, "RQST_SRVC_INST_NO"  , initValue["RQST_SRVC_INST_NO"]); // 의뢰기관-병무청(2000041830)
//            dsDetail.setValue(0, "DSCSN_SE_CD"        , initValue["DSCSN_SE_CD"]);       // 상담구분
//            dsDetail.setValue(0, "DSCSN_CN"           , initValue["DSCSN_CN"]);          // 상담내용
//            dsDetail.setValue(0, "RQST_ATCFL_NM"      , initValue["RQST_ATCFL_NM"]);     // 첨부파일명
//            dsDetail.setValue(0, "BRDT"               , initValue["BRDT"]);              // 생년월일
//            
//            dsDetail.setValue(0, "SRVC_RQST_APLY_NO2" , initValue["SRVC_RQST_APLY_NO2"]);// 서비스의뢰신청번호(CAA100확인용)
//            dsDetail.setValue(0, "RQST_PRCS_YMD"      , initValue["RQST_PRCS_YMD"]);     // 접수일자
//            
//            //입력부분CAA100
//            dsDetail.setValue(0, "RCPT_SE_CD"             , initValue["RCPT_SE_CD"]);         // 접수구분코드
//            dsDetail.setValue(0, "RQST_PRCS_SRVC_INST_NO" , initValue["RQST_PRCS_SRVC_INST_NO"]);  // 처리기관번호
//            dsDetail.setValue(0, "RQST_PRCS_SRVC_INST_NM" , initValue["RQST_PRCS_SRVC_INST_NM"]);  // 처리기관명
//            
//            
//            /* 대상자정보 SEA200 연계추가컬럼*/
//            dsDetail.setValue(0, "PROBM_STTS_LCLAS_SE_CD"  , initValue["PROBM_STTS_LCLAS_SE_CD"]);  // 문제상태대분류구분코드
//            dsDetail.setValue(0, "PROBM_STTS_MLSFC_SE_CD"  , initValue["PROBM_STTS_MLSFC_SE_CD"]);  // 문제상태중분류구분코드
//            dsDetail.setValue(0, "PROBM_STTS_SCLAS_SE_CD"  , initValue["PROBM_STTS_SCLAS_SE_CD"]);  // 문제상태대분류구분코드
//            dsDetail.setValue(0, "PROBM_STTS_LCLAS_SE_CD"  , initValue["PROBM_STTS_LCLAS_SE_CD"]);  // 문제상태소분류구분코드
//            dsDetail.setValue(0, "PROBM_CAS_LCLAS_SE_CD"   , initValue["PROBM_CAS_LCLAS_SE_CD"]);   // 문제원인대분류구분코드
//            dsDetail.setValue(0, "PROBM_CAS_SCLAS_SE_CD"   , initValue["PROBM_CAS_SCLAS_SE_CD"]);   // 문제원인기타내용
//            
//            var sProbmEtcCn = initValue["PROBM_CAS_ETC_CN"].toString();
//            var grdLotFom = app.lookup("grpRqstRcptResult1").getLayout();
//            if(sProbmEtcCn != '' || sProbmEtcCn != null){
//                grdLotFom.setRowVisible(0, false);                                
//            }
//            dsDetail.setValue(0, "PROBM_CAS_ETC_CN"        , initValue["PROBM_CAS_ETC_CN"]);        // 문제원인기타내용
//            dsDetail.setValue(0, "YNGBGS_STTS_LCLAS_SE_CD" , initValue["YNGBGS_STTS_LCLAS_SE_CD"]); // 청소년상태구분코드
//            
//            var sRcptSeCd = dsDetail.getRowData(0).RCPT_SE_CD;
//            
//            if(sRcptSeCd == ''){
//                dsDetail.setValue(0, "PRCS_PIC_TELNO"         , sWrdTelNo); // 처리담당자번호
//                dsDetail.setValue(0, "PRCS_PIC_NM"            , userNm);       // 처리담당자명
//                dsDetail.setValue(0, "PRCS_PIC_NO"            , userNo);       // 처리담당자번호                
//                dsDetail.setValue(0, "PRCS_YMD"               , vsToday);                // 처리일자
//                
//            }else{
//                dsDetail.setValue(0, "PRCS_PIC_TELNO"         , initValue["PRCS_PIC_TELNO"]); // 처리담당자번호
//                dsDetail.setValue(0, "PRCS_PIC_NM"            , initValue["PRCS_PIC_NM"]);       // 처리담당자명
//                dsDetail.setValue(0, "RQST_PRCS_YMD"          , initValue["RQST_PRCS_YMD"]);           // 접수일자
//                dsDetail.setValue(0, "PRCS_YMD"               , initValue["PRCS_YMD"]);           // 처리일자
//                dsDetail.setValue(0, "RJCT_CS_CN"             , initValue["RJCT_CS_CN"]);              // 반려사유내용
//                
//            }
//            
//            
////            if(!initValue["RCPT_SE_CD"]){
////                dsDetail.setValue(0, "PRCS_PIC_TELNO"         , initValue["PRCS_PIC_TELNO"]); // 처리담당자번호
////                dsDetail.setValue(0, "PRCS_PIC_NM"            , userNm);       // 처리담당자명
////                dsDetail.setValue(0, "PRCS_PIC_NO"            , userNo);       // 처리담당자번호                
////            }else{
////                dsDetail.setValue(0, "PRCS_PIC_TELNO"         , initValue["PRCS_PIC_TELNO"]); // 처리담당자번호
////                dsDetail.setValue(0, "PRCS_PIC_NM"            , initValue["PRCS_PIC_NM"]);       // 처리담당자명
////            }
//            
////            dsDetail.setValue(0, "PRCS_YMD"               , initValue["PRCS_YMD"]);                // 처리일자
//
//            dsDetail.setRowState(0, cpr.data.tabledata.RowState.UNCHANGED);
//            
////            console.log("처리담당자:::::" + initValue["PRCS_PIC_NM"]);
////            console.log("처리담당자번호:::::" + initValue["PRCS_PIC_TELNO"]);
//        }
//    }    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInput1Search(e){

    var comSearchInput1 = e.control;
    
    var initValue = app.lookup("dsDetail");
    initValue.setValue("LINK_UNT_TASKWK_SE_CD", app.lookup("cmb2").value);
    
    var initValue = {
        "LINK_UNT_TASKWK_SE_CD" : app.lookup("cmb2").value  
    }
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 처리기관 조회";
    var width       = 940;
    var height      = 760;
    var voInitValue = "";  
    
    var voInitValue = "";
    var dsCAA100 = app.lookup("dsCAA100");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {

            util.Control.setValue(app, "comSearchInput1", voReturnVal.getValue("INST_NM"));
             //단위시스템
            dsCAA100.setValue(0, "RQST_PRCS_SRVC_INST_NO", voReturnVal.getValue("INST_NO")); 
            dsCAA100.setValue(0, "RQST_PRCS_SRVC_INST_NM", voReturnVal.getValue("INST_NM")); 
            dsCAA100.setValue(0, "RQST_UNT_TASKWK_SE_CD", voReturnVal.getValue("UNIT_CODE")); 
            dsCAA100.setValue(0, "RQST_UNT_TASKWK_SE_NM", voReturnVal.getValue("UNIT_NM")); 
            dsCAA100.setValue(0, "PRCS_PIC_NM", voReturnVal.getValue("PIC_NM_ENCPT")); //의뢰처리담당자명
            dsCAA100.setValue(0, "PRCS_PIC_NO", voReturnVal.getValue("PIC_ENFSN_NO")); //의뢰처리담당자번호
            dsCAA100.setValue(0, "PRCS_PIC_TELNO", voReturnVal.getValue("PIC_MBL_TELNO")); //처리담당자전화번호
            
        }
        util.Control.redraw(app, "grpRqstRcptResult");
    }, initValue);  
}



/*
 * "수정" 버튼(btnUpdate)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnUpdateClick(e){
    
    var btnUpdate = e.control;
    
    setDtlCrud("UPDATE");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){

    var btnRestore = e.control;

    doList();
    setDtlCrud("READ");

//    app.lookup("dsDetail").revert();

//    if(msCrudType != "CREATE") {
//        setDtlCrud("READ");
//    } else {
//        setDtlCrud("CREATE");
//    }
//    util.DataSet.revertRow(app, "dsCAA100", 0)
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    
    var btnSave = e.control;
    
    var trprRrno = app.lookup("mse_TRPR_RRNO");
    var rcptSeCd = app.lookup("cmb1").value;
    var dsCAA100 = app.lookup("dsCAA100");
    
    // 프리폼 필수값 유효성 체크 (저장 confirm 전에 체크)
    if (!util.validate(app, "grpRqstRcptResult1" ))  return false;
  
    /* 접수승인*/
    if(rcptSeCd == "21"){
//        if(trprRrno.value == null) {
//            util.Msg.alert(app, "대상자의 주민등록번호가 없습니다 .반려 처리 바랍니다.");
//            return false; 
//        }
        // 문제상태및 원인 분류코드 입력 체크 ( 문제상태원인 SEB130 )
        if ( ! comboSelectCheck() ) return false;
        // 청소년상태구분코드 YNGBGS_STTS_LCLAS_SE_CD ( 사례기본 SEB100 )
        if (! util.validate(app, "cmb_YNGBGS_STTS_LCLAS_SE_CD")) return false;          

        dsCAA100.setValue(0, "RQST_PRCS_YMD", app.lookup("dti_PRCS_YMD").value);  /* 접수승인일자*/
        dsCAA100.setValue(0, "PRCS_YMD", "");  /* 반려처리일자*/
        dsCAA100.setValue(0, "RJCT_CS_CN", "");  /* 반려사유내용*/
    /* 반려처리*/
    }else if(rcptSeCd == "30"){
        dsCAA100.setValue(0, "PRCS_YMD", app.lookup("dti_PRCS_YMD").value);      /* 반려처리일자*/
        dsCAA100.setValue(0, "RQST_PRCS_YMD", "");  /* 접수승인일자*/
    }
    
//    console.log(app.lookup("dsCAA100").getRowDataRanged());

    util.Msg.confirm(app, "CRM-M001", null, function(){       
        // 저장 하시겠습니까?
        doSave();       // 상세저장
    }, function(){
        
    }, "저장확인");
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_PRCS_PIC_NMClick(e){
    var sipb_PRCS_PIC_NM = e.control;
    
    var appid = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "담당자 검색";
    var width = 940;
    var height = 760;
    
    var voInitValue = {
        "LINK_UNT_TASKWK_SE_CD": untTaskwk
    };
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            
            app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NM" , voReturnVal.getValue("INST_NM"));          // 담당기관명
            app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NO" , voReturnVal.getValue("INST_NO"));          // 담당기관번호
            app.lookup("dsCAA100").setValue(0, "PRCS_PIC_NM"            , voReturnVal.getValue("FLNM"));             // 담당자명
            app.lookup("dsCAA100").setValue(0, "PRCS_PIC_NO"            , voReturnVal.getValue("MEMBER_NO"));        // 담당자번호                 
            app.lookup("dsCAA100").setValue(0, "PRCS_PIC_TELNO"         , voReturnVal.getValue("WRD_TELNO"));        // 담당자번호                 
            
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);     
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_PRCS_PIC_NMClear(e){
    var sipb_PRCS_PIC_NM = e.control;
    
    app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NM" , null);        // 담당기관명
    app.lookup("dsCAA100").setValue(0, "RQST_PRCS_SRVC_INST_NO" , null);        // 담당기관번호
    app.lookup("dsCAA100").setValue(0, "PRCS_PIC_NM"            , null);        // 담당자명
    app.lookup("dsCAA100").setValue(0, "PRCS_PIC_NO"            , null);        // 담당자번호                 
    app.lookup("dsCAA100").setValue(0, "PRCS_PIC_TELNO"         , null);        // 담당자번호       
    
    util.Control.redraw(app, "grpData");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_LCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_LCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 문제상태대분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;
    
    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_LCLAS_SE_CD");    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_MLSFC_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_MLSFC_SE_CD = e.control;
    var vaNewSelt = e.newSelection;
    
    // 문제상태중분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_MLSFC_SE_CD");      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_STTS_SCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_STTS_SCLAS_SE_CD = e.control;
    var vaNewSelt = e.newSelection;    
    // 문제상태소분류
    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_STTS_SCLAS_SE_CD");      
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_CAS_LCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_CAS_LCLAS_SE_CD = e.control;
    // 문제원인대분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_LCLAS_SE_CD");       
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_PROBM_CAS_SCLAS_SE_CDSelectionChange(e){
    var cmb_PROBM_CAS_SCLAS_SE_CD = e.control;
        // 문제원인 소분류
    var vaNewSelt = e.newSelection;

    // 선택된 행이 없다면 예외처리
    if (vaNewSelt.length < 1) return;

    var vsNewVal = vaNewSelt[0].value;
    selectProbmSection(vsNewVal, "PROBM_CAS_SCLAS_SE_CD");  
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange2(e){
    var cmb1 = e.control;
    
    /* 접수승인구분코드 ( 21 : 승인, 30 : 반려)*/
    
    var cmbVal = cmb1.value;

    setRcptSeCd(cmbVal);    
}


/**
 * @param {any} val
 */
function setRcptSeCd(val){
    
    var cmbVal = app.lookup("cmb1");
    var grpLotForm = app.lookup("grpRqstRcptResult1").getLayout();
    var ipb1 = app.lookup("ipb1");
    var cmb1 = app.lookup("cmb_YNGBGS_STTS_LCLAS_SE_CD");
    
    
    if('21' == val){
        
        app.lookup("opt_PRCS_YMD").value = '접수일자';
        
        grpLotForm.setRowVisible(2, false);
        grpLotForm.setRowVisible(3, true);
        ipb1.userAttr("required", "N");
        cmb1.userAttr("required", "Y");
        
    }else if('30' == val){
        
        app.lookup("opt_PRCS_YMD").value = '반려일자';
        
        grpLotForm.setRowVisible(2, true);
        grpLotForm.setRowVisible(3, false);
        ipb1.userAttr("required", "Y");
        cmb1.userAttr("required", "N");
        
    }
    
        app.lookup("dsCAA100").setValue(0, "RJCT_CS_CN"  , null);
        
        app.lookup("dsCAA100").setValue(0, "PROBM_STTS_LCLAS_SE_CD"  , null);
        app.lookup("dsCAA100").setValue(0, "PROBM_STTS_MLSFC_SE_CD"  , null);
        app.lookup("dsCAA100").setValue(0, "PROBM_STTS_SCLAS_SE_CD"  , null);
        app.lookup("dsCAA100").setValue(0, "PROBM_CAS_LCLAS_SE_CD"   , null);
        app.lookup("dsCAA100").setValue(0, "PROBM_CAS_SCLAS_SE_CD"   , null);
        app.lookup("dsCAA100").setValue(0, "PROBM_CAS_ETC_CN"        , null);
        app.lookup("dsCAA100").setValue(0, "YNGBGS_STTS_LCLAS_SE_CD" , null);       
}

/*
 * 아웃풋(optFileView)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOptFileViewClick(e){
    var optFileView = e.control;
    
    var realFileNm = app.lookup("dsCAA130").getValue(0, "RQST_ATCFL_NM");
    if(ValueUtil.isNull(realFileNm)) return false;
    
    /** @type cpr.data.DataSet */
    var dsFile = app.lookup("dsCAA130");
    
    if (dsFile.getRowCount() == 0) {
        return false;
    }
    
    var strSrvcRqstAplyNo = dsFile.getValue(0, "SRVC_RQST_APLY_NO");
    var strEsbSeq         = dsFile.getValue(0, "ESB_SEQ");
    var strRqstAtcflNm    = dsFile.getValue(0, "RQST_ATCFL_NM");
    var strRqstAtcflPath  = dsFile.getValue(0, "RQST_ATCFL_PATH");
    var strRqstAtcflSynyN = dsFile.getValue(0, "RQST_ATCFL_SYN_YN");
    var strRqstAtcflYmd   = dsFile.getValue(0, "RQST_ATCFL_YMD");
    
    util.DataMap.setValue(app, "dmFile", "SRVC_RQST_APLY_NO" , strSrvcRqstAplyNo);
    util.DataMap.setValue(app, "dmFile", "ESB_SEQ"           , strEsbSeq);
    util.DataMap.setValue(app, "dmFile", "RQST_ATCFL_NM"     , strRqstAtcflNm);
    util.DataMap.setValue(app, "dmFile", "RQST_ATCFL_PATH"   , strRqstAtcflPath);
    util.DataMap.setValue(app, "dmFile", "RQST_ATCFL_SYN_YN" , strRqstAtcflSynyN);
    util.DataMap.setValue(app, "dmFile", "RQST_ATCFL_YMD"    , strRqstAtcflYmd);
    
    var voSumit = app.lookup("subFileDown");
    util.Submit.send(app, "subFileDown", function(pbSuccess) {
        if (pbSuccess) {


        }
    });    
    
}
