/************************************************
 * @파일명     : dscsnOutrcInsert.js
 * @프로그램명 : 아웃리치 등록 
 * @작성자     : Kwon.Min.Seo
 * @작성일자   : 2022. 6. 9. 오후 5:14:17
 * @수정로그   : 
 * [일자, 수정자] 내용
 * [2022.06.09 : Kwon.Min.Seo] 최초작성 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util          = createCommonUtil();
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)
var vsHour        = moment().format("HHmm");                               // 현재시간(HH:mm)
var trprInfoNo    = null;

var userId        = util.Auth.getUserInfo(app, "USER_ID");                  // 사용자ID
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명
var userContacts  = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");          // 권한목록
var untTaskwkSeCd = util.Auth.getUserInfo(app, "UNT_TASKWK_SE_CD");   // 단위업무
var untTaskwk     = util.Auth.getUserInfo(app, "UNT_TASKWK").replace(",", "").replace(",", "");         // 단위업무

// 2022-07-05 YOO.CHI.HOON user 정보 추가 ( 등록시 담당자정보 셋팅 )
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자 번호
var instNm        = util.Auth.getUserInfo(app, "INST_NM");                  // 기관명
var instNo        = util.Auth.getUserInfo(app, "INST_NO");                  // 기관 번호

var uneartActvtClSeCd = ["nbe1", "nbe2", "nbe3", "nbe4", "nbe5", "nbe6", "nbe7", "nbe8", "nbe9", "nbe10", "nbe11", "nbe12"];

var msCrudType      = "READ"; // step에 따른 탭 상태
var vsEryyGrDscsnNo = "";     // 초기집단상담번호(EG)

/* 버튼권한 제어*/
var inqUseYn = "";     //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
var dtlUseYn = "";     //상세조회버튼사용여부
var regUseYn = "";    //등록버튼사용여부
var mdfUseYn = "";    //수정버튼사용여부
var delUseYn = "";    //삭제버튼사용여부
var mngUseYn = "";    //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다

var sGrpAuthSeCd = util.Auth.getUserInfo(app, "GROUP_AUTHRT_SE_CD");
var sAuthSeCd    = util.Auth.getUserInfo(app, "AUTHRT_SE_CD");

//=================================================================================
// [Function]
//=================================================================================
/**
 * 상세 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doDetail(psStatus){

    //조회 서브미션 호출
    util.Submit.send(app, "subDetail", function(pbSuccess){
        if(pbSuccess) {
           
            app.lookup("dmDetail").setValue("TYPE", "u");
            app.lookup("dmPrfmnc").setValue("TYPE", "u");
            app.lookup("dmUneartActbtCl").setValue("TYPE", "u");
            
            util.Control.redraw(app, "grpData");
            
            if(psStatus == "save"){
                
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            }else{
                
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
        
       /* 2022-12-07 YOO.CHI.HOON 온라인으의 경우 작성제외조치 (활동대상지역) 여가부요청*/
        var grdGroup = app.lookup("grpACTVT_TRGT_RGN_SGG_NM");
        var formLot  = grdGroup.getLayout();
        
        var newVal = app.lookup("dmDetail").getValue("UNEART_ACTVT_MTHD_SE_CD");
        if(newVal == "1"){
            
            grdGroup.enabled = true;
    
            app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label");
            app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label require");
            app.lookup("sipb3").userAttr("required", "Y");
            
        }else{
            
            grdGroup.enabled = false;
            
            app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label require");
            app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label");
            app.lookup("sipb3").userAttr("required", "N");        
        }
        
        var consttNo   = app.lookup("dmDetail").getValue("CONSTT_NO");
        var consttNm   = app.lookup("dmDetail").getValue("CONSTT_NM");
        var rgtrInstNo = app.lookup("dmDetail").getValue("RGTR_INST_NO");
        var rgtrInstNm = app.lookup("dmDetail").getValue("RGTR_INST_NM");        
        
        /* 2023-06-22 수정은 담당자, 담당기관 내 총괄 및 기관까지만 수정 가능하도록 함*/
        if((enfsnNo == consttNo && instNo == rgtrInstNo) || (sGrpAuthSeCd.substring(1,3) == "10" &&  instNo == rgtrInstNo) || (sGrpAuthSeCd.substring(1,3) == "20" &&  instNo == rgtrInstNo)){
           if(mdfUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnUpdate"]);       // 수정
        }
        
        getUneartActvClSeCdChk(app.lookup("dmUneartActbtCl").getValue("UNEART_ACTVT_CL_SE_CD").toString());  
        getMkcttPlaceSeCdChk(app.lookup("dmDetail").getValue("UNEART_ACTVT_MTHD_SE_CD").toString());      
        
    });
}
/**
  * 연합거리상담조회 함수
  */
 function doUniteList(){
     util.Submit.send(app, "subUniteList", function(pbSuccess) {
         if (pbSuccess) {
             
         }
     });
 }
 
 /**
  * 쉼터자체활동조회 함수
  */    
 function doSheltrList(){
     util.Submit.send(app, "subSheltrList", function(pbSuccess) {
         if (pbSuccess) {
             
         }
     });
 }

/**
 * 데이터 저장
 */
function doSave(){
    
    // 프리폼 내 컬럼 유효성 체크
    if (!util.validate(app, "grpOutrc")) return false; //초기상담 정보
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        if(pbSuccess){
            
            util.Msg.alert(app, "INF-M000", "저장 되었습니다!");
            
            // 저장 후 재조회를 위한 초기집단상담번호(EG)를 반환받는다.
            vsEryyGrDscsnNo = app.lookup("subSave").getMetadata("ERYY_GR_DSCSN_NO");
            
            // 재조회용 dmDtlParam에 정보 저장
            app.lookup("dmSearch").setValue("ERYY_GR_DSCSN_NO", vsEryyGrDscsnNo);
            
            // 데이터셋 클리어
            app.lookup("dmDetail").reset();     // 상세정보
            app.lookup("dmPrfmnc").reset();     // 지원서비스실적
            app.lookup("dmUneartActbtCl").reset();
            app.lookup("dsUnite").revert();     // 연합거리상담조회
            app.lookup("dsSheltr").revert();    // 쉼터자체활동조회
            app.lookup("dsActn").revert();      // 조치현황
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);

            // 재조회
            doDetail("save");
            
            // 저장 및 재조회 완료 후 조회상태 변경
            fn_setDtlCrud("READ");
        } else {
            
            util.Msg.alert(app, "INF-M000", "저장 실패!");
        }
    });
}

/**
 * 상세 페이지 CRUD 권한 처리 
 * @param {"CREATE" | "READ" | "UPDATE"} psType CRUD Type
 */
function fn_setDtlCrud(psType) {

    fn_callCommCd();   // 공통코드 조회  (subOnload 호출)
    
    if (psType == "READ") {
        
        msCrudType = "READ";
        util.Control.setReadOnly(app, true,  ["grpData",   "sipb_PIC_NO", "ipb_PIC_NM", "sipb_PIC_INST_NO", "ipb_PIC_INST_NM"]);
        util.Control.setEnable(app,   true,  ["btnTrprInsert",   "btnSinglScrin"]);               // 개인정보, 원스크린
        util.Control.setVisible(app,  false, ["btnSave", "btnRestore"]);     // 저장, 취소
//        if(mdfUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnUpdate"]);       // 수정
        if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);       // 저장
        
    } else {
        
        if (psType == "CREATE") {
            
            msCrudType = "CREATE";
            
            // 데이터셋 클리어
//            app.lookup("dmDetail").clear();      // 상세정보
//            app.lookup("dsUnite").clear();       // 연합거리상담조회
//            app.lookup("dsSheltr").clear();      // 쉼터자체활동조회
//            app.lookup("dmPrfmnc").clear();      // 지원서비스실적
//            app.lookup("dmUneartActbtCl").clear();
//            app.lookup("dsActn").clear();        // 조치현황
            
            app.lookup("dmDetail").setValue("UNT_TASKWK_SE_CD", untTaskwk);
            
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnSave"]);              // 저장
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);       // 대상자등록            
            util.Control.setVisible(app,  false, ["btnUpdate", "btnRestore"]);     // 수정, 취소
        } else if (psType == "UPDATE") {
            
            msCrudType = "UPDATE";
            
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnSave",   "btnRestore"]);                          // 저장, 취소
            if(regUseYn == 'Y') util.Control.setVisible(app,  true,  ["btnTrprInsert"]);       // 대상자등록            
            util.Control.setVisible(app,  false, ["btnUpdate"]);    // 수정
        }
        
        util.Control.setReadOnly(app, false, ["grpData"]);
        util.Control.setReadOnly(app, true,  ["sipb_PIC_NO", "ipb_PIC_NM", "sipb_PIC_INST_NO", "ipb_PIC_INST_NM"]);
    }
    
    util.Control.redraw(app, "grpData");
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
            //util.Control.redraw(app, "grpSearch");
            util.Control.redraw(app, "grpData");
        }
    });
}

//=================================================================================
// [Control Event Function]
//=================================================================================
/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다. 
 * paSaveBtnId   : 저장 버튼 ID
 * paUpdateBtnId : 수정 버튼 ID
 * paDeleteBtnId : 삭제 버튼 ID
 * paInsertBtnId : 등록(신규) 버튼 ID
 */
function onBodyInit(/* cpr.events.CEvent */ e){

}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange(e){
    
    /* 2023-02-21 YOO.CHI.HOON 버튼권한 최종 추가*/
    if(e.property == "btnUseYn"){
        inqUseYn = e.newValue["INQ_BUTTON_USE_YN"];         //조회버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다
        dtlUseYn = e.newValue["DTL_INQ_BUTTON_USE_YN"];     //상세조회버튼사용여부
        mngUseYn = e.newValue["MNG_BUTTON_USE_YN"];       //관리버튼사용여부 - 프론트에서는 사용하지 않을것으로 보입니다      
        regUseYn = e.newValue["REG_BUTTON_USE_YN"];         //등록버튼사용여부
        mdfUseYn = e.newValue["MDFCN_BUTTON_USE_YN"];       //수정버튼사용여부
        delUseYn = e.newValue["DEL_BUTTON_USE_YN"];         //삭제버튼사용여부
    }     

    if (e.property == "type") {
        
        if (e.newValue == "READ") {
            msCrudType = 'READ';     
                   
        } else if (e.newValue == "CREATE") {

            msCrudType = 'CREATE';
            
            util.Control.setFocus(app, "cmb_DSCSN_COURS_SE_CD");

            app.lookup("dmDetail").setValue("CONSTT_NO", enfsnNo);
            app.lookup("dmDetail").setValue("CONSTT_NM", userNm);
            app.lookup("dmDetail").setValue("RGTR_INST_NO", instNo);
            app.lookup("dmDetail").setValue("RGTR_INST_NM", instNm);
            
            app.lookup("dmDetail").setValue("TYPE", "i");
            app.lookup("dmPrfmnc").setValue("TYPE", "u");
            app.lookup("dmUneartActbtCl").setValue("TYPE", "i");
            
            app.lookup("dmDetail").setValue("DSCSN_YMD", vsToday);
            app.lookup("dmDetail").setValue("DSCSN_BGNG_HR", vsHour);
            app.lookup("dmDetail").setValue("UNEART_ACTVT_MTHD_SE_CD", "1");
            
            app.lookup("dmUneartActbtCl").setValue("UNEART_ACTVT_CL_SE_CD", "1");
            
            getMkcttPlaceSeCdChk(app.lookup("dmDetail").getValue("UNEART_ACTVT_MTHD_SE_CD").toString());             
            
            if(untTaskwk == "U04") {
                /* 일감-개발#479 메뉴기준 청소년 쉼터일 경우에만 아웃리치 등록시 활동구분 내 자체활동이 디폴트 값으로 되도록 해주세요*/
                app.lookup("dmUneartActbtCl").setValue("UNEART_ACTVT_CL_SE_CD", "2");
                    getUneartActvClSeCdChk(app.lookup("dmUneartActbtCl").getValue("UNEART_ACTVT_CL_SE_CD").toString());
                
                /* 2023-06-09 오픈전잔여업무 가정밖청소년 발굴 조치 현황 -> 가정밖청소년 발굴 조치 면담사례 변경요청*/
                app.lookup("comGridTitle").title = '가정밖청소년 발굴 조치 면담사례';
            }    
            
            doUniteList();
            doSheltrList();
            
        }
        
    } else if (e.property == "data") {

        if(untTaskwk == "U04") {
            /* 2023-06-09 오픈전잔여업무 가정밖청소년 발굴 조치 현황 -> 가정밖청소년 발굴 조치 면담사례 변경요청*/
            app.lookup("comGridTitle").title = '가정밖청소년 발굴 조치 면담사례';        
        }        

        //app.lookup("dmDetailInfo").build(e.newValue);
        app.lookup("dmSearch").build(e.newValue);
    
        msCrudType = 'READ';
        
        // 발굴목록(부모) 화면에서 파라메터 넘겨준 갓 셋팅(DSCSN_NO => ERYY_DSCSN_NO)
        var vcDscsnNo = app.lookup("dmSearch").getValue("DSCSN_NO");
        app.lookup("dmSearch").setValue("ERYY_GR_DSCSN_NO", vcDscsnNo);
        
        // 상세조회
        doDetail();
    }
    
    fn_setDtlCrud(msCrudType);     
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
    
    if (!util.validate(app, "grpOutrc"))  return false;        /* 활동기본정보*/
    if (!util.validate(app, "grp2"))  return false;            /* 활동기본정보*/
    if (!util.validate(app, "grdActn"))  return false;         /* 가정밖청소년 발굴 조치 현황*/
    
  // 2022-10-08 YOO.CHI.HOON - 대상자 선택 그리고 중복대상자 등록 체크
    var gridRowCnt      = util.Grid.getRowCount(app, "grdActn");
    if (gridRowCnt > 0) {
        var voDataSet1       = app.lookup("dsActn");
        var voTrprInfoNo     = voDataSet1.getColumnData("TRPR_INFO_NO");
        
        for (var i = 0; i < voTrprInfoNo.length; i++){
            var dupChkCnt = 0;
            for (var j = 0; j < voTrprInfoNo.length; j++){
                if (voTrprInfoNo[i] == voTrprInfoNo[j]) dupChkCnt ++;
            }
            if (dupChkCnt > 1) {
                break;
            }
        }
        if (dupChkCnt > 1){
            var psMsgId = "동일한 대상자가 이미 등록되어있습니다.\n확인 후 다시 선택바랍니다.";
            var psTitle = "대상자 목록";
            util.Msg.alert(app, psMsgId, null, function(){
                util.Control.setFocus(app, "sipb_TRPR_NM");
            }, psTitle);
            return false;         
        }           
    }
    
    /* 지원서비스 기타내용*/
    var nope99Cnt = app.lookup("dmPrfmnc").getValue("NOPE_99_CNT");
    var nope99Nm  = app.lookup("dmPrfmnc").getValue("NOPE_99_NM");
    
    var cnt = ValueUtil.fixNumber(nope99Cnt);
    if(nope99Cnt > 0){
        if(nope99Nm == '' || nope99Nm == null){
            util.Msg.alert(app, "지원서비스 기타내역을 입력 바랍니다.", "지원서비스 기타");
            return false;            
        }
    }
    
    if(nope99Nm != '' && nope99Nm != null){
        if(cnt <= 0){
            util.Msg.alert(app, "지원서비스 기타건수가 입력되지 않았습니다.", "지원서비스 실적");
            return false;                 
        }
    }
    
    /* 2023-06-09 개발원_잔여업무 576 기타 선택시 조치기타내용 입력값을 필수(기타 입력건수가 많은데 사유를 확인할 수 없어서 반영 요청)*/
    var dsActn = app.lookup("dsActn");
    var rowCnt = dsActn.getRowCount();
    if(rowCnt >= 1){
        var boChk = true;
        var nIdx  = 0;
        /* 기타 ACTN_TYPE_SE_CD(아웃리치 조치유형 구분코드, 99 : 기타)*/
        for(var i =0; i< rowCnt; i++){
             var atcnTypeSeCd = ValueUtil.fixNumber(dsActn.getValue(i, "ACTN_TYPE_SE_CD")); /* 조치유형구분*/                        
             var actnEtcCn    = dsActn.getValue(i, "ACTN_ETC_CN"); /* 조치기타내용*/                        
             if(atcnTypeSeCd == 99){
                if(actnEtcCn == null || actnEtcCn == '' || actnEtcCn == undefined){
                 boChk = false;
                 nIdx  = i;
                 break;   
                }                 
             }
        }
        
        if(!boChk){
         var psTitle = '조치유형구분';
         var psMsgId = '조치기타내용을 입력바랍니다.';
         
         util.Msg.alert(app, psMsgId, null, function(){
             app.lookup("grdActn").focusCell(nIdx, "ACTN_ETC_CN");
         }, psTitle);
         return;            
        }
    }
    
    util.Msg.confirm(app, "CRM-M001", null, function(){
        
//    if(rowCnt == null || rowCnt == "" || rowCnt == 0){
//        alert("대상자목록이 1건 이상 존재해야합니다.");
//        util.Msg.alert(app, "대상자가 선택되지 않았습니다.", null, function(){
//        }, "대상자목록");
//        return false;
//    }
    // 2022-09-28 YOO.CHI.HOON ( 대상자를 선택하지 않아도 등록이 되어 대상자 선택체크 추가 )
//    var noTrprInfoNo = 0;
//    var noRowIdx     = 0;
//    var voDataSet    = app.lookup("dsActn");
//    var voTrprInfoNo = voDataSet.getColumnData("TRPR_INFO_NO");
//    
//    for (var i = 0; i < voTrprInfoNo.length; i++){
//        if (voTrprInfoNo[i] == "" || voTrprInfoNo[i] == null){
//            noRowIdx = i;
//            noTrprInfoNo ++;
//            break;
//        }
//    }
//    if (noTrprInfoNo >= 1){
//        var psMsgId = "대상자가 선택되지 않았습니다.\n대상자를 선택 후 등록 바랍니다.";
//        var psTitle = "대상자 목록";
//        util.Msg.alert(app, psMsgId, null, function(){
//            util.Grid.setFocusColumn(app, "grdActn", "TRPR_NM", noRowIdx);
//        }, psTitle);
//        return false;         
//    }
    
        // 저장 하시겠습니까?
        doSave();       // 상세저장
    }, function(){
        
    }, "저장확인");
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
 * "삭제" 버튼(btnDelete)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnDeleteClick(e){
    var btnDelete = e.control;
    
    util.Msg.confirm(app, "CRM-M002", null, function(){

        // 삭제 하시겠습니까?
        app.lookup("dmDetail").setValue("TYPE", "d");
        //util.DataSet.setValue(app, "dmDetail", 0, "TYPE", "DELETE");
        
        doSave();       // 상세저장
    }, function(){
        
    }, "삭제확인");
}

/*
 * "취소" 버튼(btnRestore)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnRestoreClick(e){
    var btnRestore = e.control;
    
    // 상세조회
    doDetail();    
    fn_setDtlCrud("READ");

//    app.lookup("dmDetail").reset();
//    app.lookup("dsUnite").revert();
//    app.lookup("dsSheltr").revert();
//    app.lookup("dmPrfmnc").reset();
//    app.lookup("dsActn").revert();
}

/*
 * "닫기" 버튼(btnDtlClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    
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
 * "대상자정보등록"에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnTrprInsertClick(/* cpr.events.CMouseEvent */ e){

    var btnTrprInsert     = e.control;
    var detailUrl         = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
    var detailTtile       = "대상자 등록"
    var type              = "CREATE";  // 화면속성 설정 
    var sCaseTrprTypeSeCd = "11"; // 사례대상자유형구분코드 11(아웃리치대상자)
    var voInitValue      = {"type" : type,
                            "CASE_TRPR_TYPE_SE_CD" : sCaseTrprTypeSeCd
                           };
                                   
    util.Dialog.open(app, detailUrl, detailTtile, 1250, 900, function(e){
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (! ValueUtil.isNull(voReturnVal)){
            
            util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
            util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
            util.Control.setValue(app, "rdb_SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);
            util.Control.setValue(app, "ipb_PRTCR_NM", voReturnVal["PRTCR_NM"]);
            util.Control.setValue(app, "dti_TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);
        }
        
    }, voInitValue);
}

/*
 * "활동대상지역"에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.  
 */
function onSipbActvtTrgtRgnSggCdSearch(/* cpr.events.CMouseEvent */ e){
    
    var sipbRcptPic = e.control;
    var detailUrl   = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "활동대상지역 조회";
    
    var vsCtpvCd = app.lookup("dmDetail").getValue("ACTVT_TRGT_RGN_SGG_CD").substring(0,2); // 시도코드
//console.log("dscsnUneartInsert.onSipbActvtTrgtRgnSggCdSearch.vsCtpvCd=[" + vsCtpvCd + "]");
    var vsSggNm  = app.lookup("dmDetail").getValue("ACTVT_TRGT_RGN_SGG_NM");  // 시군구명
    var vsSggCd  = app.lookup("dmDetail").getValue("ACTVT_TRGT_RGN_SGG_CD");                // 활동대상지역시군구코드
    
    var voInitValue     = {"CTPV_CD" : vsCtpvCd
                          ,"SGG_NM"  : vsSggNm
                          ,"SGG_CD"  : vsSggCd };
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 760, function(e) {
        
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

//console.log("dscsnOutrcInsert.onSipbRcptPicNoSearch.returnValue=[" + ValueUtil.fixNull(voReturnVal) + "]");
        if(!ValueUtil.isNull(voReturnVal)){
            
            app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_SGG_CD",  voReturnVal["SGG_CD"]); // 활동대상지역시군구코드
            app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_SGG_NM",  voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]);
            util.Control.redraw(app, "grpData");
        }
    }, voInitValue);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe1ValueChange7(e){
    var nbe_ERYY_DSCSN_MALE_NOPE = e.control;
    var Vonbe1 = nbe_ERYY_DSCSN_MALE_NOPE.numberValue;
    var Vonbe2 = app.lookup("nbe_ERYY_DSCSN_FEMALE_NOPE").numberValue;
    var Voipb1 = app.lookup("ipb_SUM_NOPE_CNT");
    
    var sum = Vonbe1 + Vonbe2;
    
//    
//    console.log(Vonbe1);
//    console.log(Vonbe2);
//    console.log("sum = " + sum);
    
    Voipb1.putValue(sum);
       
//console.log("Voipb1 = " + Voipb1);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe2ValueChange(e){
    var nbe_ERYY_DSCSN_FEMALE_NOPE = e.control;
    
    var Vonbe1 = app.lookup("nbe_ERYY_DSCSN_MALE_NOPE").numberValue;
    var Vonbe2 = nbe_ERYY_DSCSN_FEMALE_NOPE.numberValue;
    var Voipb1 = app.lookup("ipb_SUM_NOPE_CNT");
    
    var sum = Vonbe1 + Vonbe2;
    
//console.log(Vonbe1);
//console.log(Vonbe2);
//    console.log("sum = " + sum);
    
    Voipb1.putValue(sum);
    
//console.log("Voipb1 = " + Voipb1);
    
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe4ValueChange(e){
   // 가정 밖 청소년 상담 수
    var nbe_HOUSEK_DSCSN_CNT = e.control;
    
    var Vonbe4 = nbe_HOUSEK_DSCSN_CNT.numberValue;
    var Vonbe5 = app.lookup("nbe_ETC_DSCSN_CNT").numberValue;
    var Voipb3 = app.lookup("ipb_SUM_DSCSN_CNT");
    
    var sum = Vonbe4 + Vonbe5;
    
//console.log(Vonbe4);
//console.log(Vonbe5);
    console.log("sum = " + sum);
    
    Voipb3.putValue(sum);
    
//console.log("Voipb1 = " + Voipb1);
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe5ValueChange(e){
    // 그 외 상담수
    var opt_ETC_DSCSN_CNT = e.control;
    
    var Vonbe4 = app.lookup("nbe_HOUSEK_DSCSN_CNT").numberValue;
    var Vonbe5 = opt_ETC_DSCSN_CNT.numberValue;
    var Voipb3 = app.lookup("ipb_SUM_DSCSN_CNT");
    
    var sum = Vonbe4 + Vonbe5;
    
//console.log(Vonbe4);
//console.log(Vonbe5);
    console.log("sum = " + sum);
    
    Voipb3.putValue(sum);
    
//console.log("Voipb1 = " + Voipb1);
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe7ValueChange(e){
    //  심리검사 수
    var nbe_NOPE_01_CNT = e.control;
    
    var Vonbe7  = nbe_NOPE_01_CNT.numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
    
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe8ValueChange(e){
    //  진료 및 치료지원 수
    var nbe_NOPE_02_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = nbe_NOPE_02_CNT.numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe9ValueChange(e){
    //  의약품·의약외품 지원 수
    var nbe_NOPE_03_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = nbe_NOPE_03_CNT.numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe10ValueChange(e){
    //  의복지원 수
    var nbe_NOPE_04_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = nbe_NOPE_04_CNT.numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe11ValueChange(e){
    //   위생지원 수
    var nbe_NOPE_05_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = nbe_NOPE_05_CNT.numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe12ValueChange(e){
    //  먹거리 지원 수
    var nbe_NOPE_06_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = nbe_NOPE_06_CNT.numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe13ValueChange(e){
    //   교통(이동)지원 수
    var nbe_NOPE_07_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = nbe_NOPE_07_CNT.numberValue;    
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe14ValueChange(e){
    //  휴식 및 놀이지원 수
    var nbe_NOPE_08_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = nbe_NOPE_08_CNT.numberValue;    
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe15ValueChange(e){
    //  생활용품 지원 수
    var nbe_NOPE_09_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = nbe_NOPE_09_CNT.numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe16ValueChange(e){
    //  홍보 및 정보제공 수
    var nbe_NOPE_10_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = nbe_NOPE_10_CNT.numberValue; 
    var Vonbe17 = app.lookup("nbe_NOPE_99_CNT").numberValue; 
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe17ValueChange(e){
    //  기타(입력) 수
    var nbe_NOPE_99_CNT = e.control;
    
    var Vonbe7  = app.lookup("nbe_NOPE_01_CNT").numberValue;
    var Vonbe8  = app.lookup("nbe_NOPE_02_CNT").numberValue;
    var Vonbe9  = app.lookup("nbe_NOPE_03_CNT").numberValue;
    var Vonbe10 = app.lookup("nbe_NOPE_04_CNT").numberValue;
    var Vonbe11 = app.lookup("nbe_NOPE_05_CNT").numberValue;
    var Vonbe12 = app.lookup("nbe_NOPE_06_CNT").numberValue;
    var Vonbe13 = app.lookup("nbe_NOPE_07_CNT").numberValue;
    var Vonbe14 = app.lookup("nbe_NOPE_08_CNT").numberValue;
    var Vonbe15 = app.lookup("nbe_NOPE_09_CNT").numberValue;
    var Vonbe16 = app.lookup("nbe_NOPE_10_CNT").numberValue;
    var Vonbe17 = nbe_NOPE_99_CNT.numberValue;  
    var Voipb7  = app.lookup("ipb_NOPE_SUM_CNT");
    
    var sum = Vonbe7 + Vonbe8 + Vonbe9 + Vonbe10 + Vonbe11 + Vonbe12 + Vonbe13 + Vonbe14 + Vonbe15 + Vonbe16 + Vonbe17;
    
    Voipb7.putValue(sum);
}

/*
 * 사용자 정의 컨트롤에서 commonEvent 이벤트 발생 시 호출.
 * 신규, 삭제, 취소 클릭 공통 이벤트(e.status 로 구분가능)
 */
function onComGridBtnCommonEvent2(e){
    
    var comGridBtn = e.control;

    var VogrdActn  = app.lookup("grdActn").rowCount;    //대상자 목록 Grid 의 Row 수
    var delCnt =  app.lookup("dsActn").getRowStatedCount(cpr.data.tabledata.RowState.DELETED);
    
    if(delCnt > 0){
        VogrdActn = VogrdActn - delCnt; 
    }
        
    app.lookup("nbe_HOUSEK_DSCSN_CNT").putValue(VogrdActn);
    var Vonbe4 = app.lookup("nbe_HOUSEK_DSCSN_CNT").value;
    
    
    var Vonbe5 = app.lookup("nbe_ETC_DSCSN_CNT").numberValue;
    var Voipb3 = app.lookup("ipb_SUM_DSCSN_CNT");
    
    
    var sum = Number(Vonbe4) + Number(Vonbe5);

    Voipb3.putValue(sum);
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_TRPR_NMClick(e){
    var sipb_TRPR_NM = e.control;

    var detailUrl   = "app/itgcm/bizcmmns/popup/trprInfoInqPop";
    var detailTitle = "대상자정보 조회";
    
    var dsActn = app.lookup("dsActn");    
    var nIdx     = util.Grid.getIndex(app, "grdActn");
    var rowState = util.DataSet.getRowStateString(app, "dsActn", nIdx);    
    
    
    if(rowState == 'I'){
        
        util.Dialog.open(app, detailUrl, detailTitle, 1380, 600, function(e) {
    
            var dialog = e.control;
            var voReturnVal = dialog.returnValue;
    
            if(!ValueUtil.isNull(voReturnVal)){
                for(var i=0; i<dsActn.getRowCount(); i++) {
                    var sTrprInfoNo    = dsActn.getValue(i, "TRPR_INFO_NO");
                    if(sTrprInfoNo == voReturnVal["TRPR_INFO_NO"]){
                        util.Msg.alert(app, "해당 대상자가 존재합니다.\n다시 선택해주십시요.");
                        return;
                    }
                 }   
                    
                dsActn.setValue( nIdx ,"TRPR_INFO_NO",  voReturnVal["TRPR_INFO_NO"]);     // 대상자번호
                dsActn.setValue( nIdx ,"TRPR_NM",       voReturnVal["TRPR_NM"]);          // 대상자명
                dsActn.setValue( nIdx ,"SXDC_SE_CD",    voReturnVal["SXDC_SE_CD"]);       // 성별
                dsActn.setValue( nIdx ,"BRTH_YMD",      voReturnVal["TRPR_BRTH_YMD"]);    // 생년월일
                dsActn.setValue( nIdx ,"ACBG_SE_CD",    voReturnVal["ACBG_SE_CD"]);       // 학력구분코드
                
                util.Control.redraw(app, "grdActn");
            }
        });    
    }
}


/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb_CONSTT_NOClick(e){
    var sipb_CONSTT_NO = e.control;
    
    var appid       = "app/itgcms/syscmmn/popup/WorkerSingle";
    var headerTitle = "상담자 조회";
    var width       = 940;
    var height      = 660;
    
    var initValue   = {"LINK_UNT_TASKWK_SE_CD" : untTaskwk};
    
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            app.lookup("dmDetail").setValue("CONSTT_NO"     , voReturnVal.getValue("MEMBER_NO")); // 담당자번호
            app.lookup("dmDetail").setValue("CONSTT_NM"     , voReturnVal.getValue("FLNM"));      // 담당자명
            app.lookup("dmDetail").setValue("RGTR_INST_NO", voReturnVal.getValue("INST_NO"));   // 등록자기관번호
            app.lookup("dmDetail").setValue("RGTR_INST_NM", voReturnVal.getValue("INST_NM"));   // 등록자기관명
            
            util.Control.redraw(app, "grpData");
        }
    }, initValue);     
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_CONSTT_NOClear(e){
    var sipb_CONSTT_NO = e.control;
    
    app.lookup("dmDetail").setValue("CONSTT_NO"     , ""); // 담당자번호
    app.lookup("dmDetail").setValue("CONSTT_NM"     , "");      // 담당자명
    app.lookup("dmDetail").setValue("RGTR_INST_NO"  , "");   // 등록자기관번호
    app.lookup("dmDetail").setValue("RGTR_INST_NM"  , "");   // 등록자기관명
    
    util.Control.redraw(app, "grpData");    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb3Click(e){
    var sipb3 = e.control;
    
    var detailUrl   = "app/itgcm/bizcmmns/popup/sggInqPop";
    var detailTitle = "활동대상지역 조회";
    
    var voInitValue     = {};
    
    util.Dialog.open(app, detailUrl, detailTitle, 940, 560, function(e) {
        
        var dialog      = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){

            app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_SGG_CD",  voReturnVal["SGG_CD"]); // 활동대상지역시군구코드
            app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_SGG_NM",  voReturnVal["CTPV_NM"] + " " + voReturnVal["SGG_NM"]);
            
            app.lookup("ipb_ACTVT_TRGT_RGN_DTL_PLACE_NM").focus();
            util.Control.redraw(app, "grpACTVT_TRGT_RGN_SGG_NM");
        }
    });    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb3Clear(e){
    var sipb3 = e.control;
    
    app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_SGG_CD",  null);
    app.lookup("dmDetail").setValue("ACTVT_TRGT_RGN_DTL_PLACE_NM",  null);
    util.Control.redraw(app, "grpACTVT_TRGT_RGN_SGG_NM");    
}


/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    var news = e.newSelection;
    var newVal = news.value;
    
//    if(newVal == "1"){
//        uneartActvtClSeCd.forEach(function(each){
//        	if(each != "nbe11" && each != "nbe12"){
//                util.Control.setEnable(app, true, each);
//                app.lookup(each).spinButton = true;
//        	}else{
//                util.Control.setEnable(app, false, each);
//                app.lookup(each).spinButton = false;
//        	}
//            util.Control.setValue(app, each, null);
//        });
//    }else if(newVal == "2"){
//        uneartActvtClSeCd.forEach(function(each){
//        	if(each == "nbe11" || each == "nbe12"){
//                util.Control.setEnable(app, true, each);
//                app.lookup(each).spinButton = true;
//        	}else{
//                util.Control.setEnable(app, false, each);
//                app.lookup(each).spinButton = false;
//        	}
//            util.Control.setValue(app, each, null);
//        });
//    }
//    util.Control.redraw(app, "grpOutrc");

    getUneartActvClSeCdChk(newVal);

}

function getUneartActvClSeCdChk(newVal){
    
    if(newVal == "1"){
        uneartActvtClSeCd.forEach(function(each){
            if(each != "nbe11" && each != "nbe12"){
                util.Control.setEnable(app, true, each);
                app.lookup(each).spinButton = true;
            }else{
                util.Control.setEnable(app, false, each);
                app.lookup(each).spinButton = false;
            }
            
            if(msCrudType == 'CREATE' || msCrudType == "UPDATE"){
                util.Control.setValue(app, each, null);
            }
            
        });
    }else if(newVal == "2"){
        uneartActvtClSeCd.forEach(function(each){
            if(each == "nbe11" || each == "nbe12"){
                util.Control.setEnable(app, true, each);
                app.lookup(each).spinButton = true;
            }else{
                util.Control.setEnable(app, false, each);
                app.lookup(each).spinButton = false;
            }
            if(msCrudType == 'CREATE' || msCrudType == "UPDATE"){
                util.Control.setValue(app, each, null);
            }
        });
    }
    util.Control.redraw(app, "grpOutrc");    
    
}

/*
 * 넘버 에디터에서 value-change 이벤트 발생 시 호출.
 * NumberEditor의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onNbe1ValueChange(e){
    var nbe1 = e.control;
    
    /* 2022-12-05 YOO.CHI.HOON 여가부 화면변경 요청 */
        
    var controlId = nbe1.id;    
        
    var sum1 = 0;
    var sum2 = 0;
    uneartActvtClSeCd.forEach(function(each){
        
        if(controlId != "nbe11" && controlId != "nbe12"){
            
          if(each != "nbe11" || each != "nbe12"){
              var nbeVal = app.lookup(each).value;
              sum1 += ValueUtil.fixNumber(nbeVal);
          }
        }else{
          if(each == "nbe11" || each == "nbe12"){
              var nbeVal = app.lookup(each).value;
              sum2 += ValueUtil.fixNumber(nbeVal);
          }
        }
    });
    app.lookup("dmUneartActbtCl").setValue("SUM_UNEART_ACTVT_PIC_CNT1", sum1);
    app.lookup("dmUneartActbtCl").setValue("SUM_UNEART_ACTVT_PIC_CNT2", sum2);
    
    app.lookup("opt16").redraw();
    app.lookup("opt17").redraw();
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdActnRowDblclick(e){
    var grdActn = e.control;
    
    var vcGridList = app.lookup("grdActn");
    var rowIdx = e.rowIndex;
 
    if(msCrudType == 'READ'){
                
        var consttNo   = app.lookup("dmDetail").getValue("CONSTT_NO");
        var consttNm   = app.lookup("dmDetail").getValue("CONSTT_NM");
        var rgtrInstNo = app.lookup("dmDetail").getValue("RGTR_INST_NO");
        var rgtrInstNm = app.lookup("dmDetail").getValue("RGTR_INST_NM");
    
        /* 2023-06-22 대상자 개인정보 보호를 위해 대상자 상세정보 조회는 작성한 담당자, 및 담당기관 총괄 및 기관관리자만 볼수있도록 */
        if((enfsnNo == consttNo && instNo == rgtrInstNo) || (sGrpAuthSeCd.substring(1,3) == "10" &&  instNo == rgtrInstNo) || (sGrpAuthSeCd.substring(1,3) == "20" &&  instNo == rgtrInstNo)){
            
            console.log("/* 2023-06-22 대상자 개인정보 보호를 위해 대상자 상세정보 조회는 작성한 담당자, 및 담당기관 총괄 및 기관관리자만 볼수있도록 */");
       
            var sTrprInfoNo = vcGridList.getRow(rowIdx).getRowData().TRPR_INFO_NO;
            
            if(ValueUtil.isNull(sTrprInfoNo)) return false;
                var detailUrl    = "app/itgcm/bizcmmns/popup/trprInqInsertPop";
                var detailTtile  = "대상자 정보"
                var type         = "READ_ONLY";  // 화면속성 설정 
                var voInitValue   = {"type" : type,
                                     "TRPR_INFO_NO" : sTrprInfoNo
                                    };
                                               
                util.Dialog.open(app, detailUrl, detailTtile, 1200, 900, function(e){
                    
                    var dialog = e.control;
                    var voReturnVal = dialog.returnValue;
                    
                    if (! ValueUtil.isNull(voReturnVal)){
                        
                        util.Control.setValue(app, "ipb_TRPR_INFO_NO", voReturnVal["TRPR_INFO_NO"]);
                        util.Control.setValue(app, "ipb_TRPR_NM", voReturnVal["TRPR_NM"]);
                        util.Control.setValue(app, "rdb_SXDC_SE_CD", voReturnVal["SXDC_SE_CD"]);
                        util.Control.setValue(app, "ipb_PRTCR_NM", voReturnVal["PRTCR_NM"]);
                        util.Control.setValue(app, "dti_TRPR_BRTH_YMD", voReturnVal["TRPR_BRTH_YMD"]);
                    }
                }, voInitValue);        
            }
    }
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_DSCSN_COURS_SE_CDSelectionChange(e){
    var cmb_DSCSN_COURS_SE_CD = e.control;
    
    var newSel = e.newSelection;
    var newVal = newSel[0].value;
    
    /* 2022-12-07 YOO.CHI.HOON 온라인으의 경우 작성제외조치 (활동대상지역) 여가부요청*/
//    var grdGroup = app.lookup("grpACTVT_TRGT_RGN_SGG_NM");
//    var formLot  = grdGroup.getLayout();
//    
//    if(newVal == "1"){
//        
//        grdGroup.enabled = true;
//
//        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label");
//        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label require");
//        app.lookup("sipb3").userAttr("required", "Y");
//        
//    }else{
//        
//        grdGroup.enabled = false;
//        
//        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label require");
//        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label");
//        app.lookup("sipb3").userAttr("required", "N");        
//    }
//
//        util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_SGG_CD", null);
//        util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_SGG_NM", null);
//        util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_DTL_PLACE_NM", null);    
//        
//        var grdList = app.lookup("grdActn");
//        var grdCnt  = grdList.getRowCount();
//        
//        if (grdCnt <= 0) return false;
//        for(var idx = 0; idx < grdCnt; idx++){
//            
//            grdList.getRow(idx).setValue("MKCTT_PLACE_SE_CD" , null);
//            grdList.getRow(idx).setValue("MKCTT_PLACE_ETC_NM", null);
//        }
//    
//    grdGroup.redraw();

    getMkcttPlaceSeCdChk(newVal);
}

function getMkcttPlaceSeCdChk(newVal){
    
    /* 2022-12-07 YOO.CHI.HOON 온라인으의 경우 작성제외조치 (활동대상지역) 여가부요청*/
    var grdGroup = app.lookup("grpACTVT_TRGT_RGN_SGG_NM");
    var formLot  = grdGroup.getLayout();
    
    if(newVal == "1"){
        
        grdGroup.enabled = true;

        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label");
        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label require");
        app.lookup("sipb3").userAttr("required", "Y");
        
    }else{
        
        grdGroup.enabled = false;
        
        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.removeClass("label require");
        app.lookup("opt_ACTVT_TRGT_RGN_SGG_CD").style.addClass("label");
        app.lookup("sipb3").userAttr("required", "N");        
    }
        
        if(msCrudType == 'CREATE' || msCrudType == 'UPDATE'){
            util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_SGG_CD", null);
            util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_SGG_NM", null);
            util.DataMap.setValue(app, "dmDetail", "ACTVT_TRGT_RGN_DTL_PLACE_NM", null);    
            
            var grdList = app.lookup("grdActn");
            var grdCnt  = grdList.getRowCount();
            
            if (grdCnt <= 0) return false;
            for(var idx = 0; idx < grdCnt; idx++){
                
                grdList.getRow(idx).setValue("MKCTT_PLACE_SE_CD" , null);
                grdList.getRow(idx).setValue("MKCTT_PLACE_ETC_NM", null);
            }
        }
    grdGroup.redraw();    
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_MKCTT_PLACE_SE_CDSelectionChange(e){
    var cmb_MKCTT_PLACE_SE_CD = e.control;
    
    var newSel = e.newSelection;
    var newVal = newSel[0].value;   
    
    var rowIdx = app.lookup("grdActn").getSelectedRowIndex();
    if(newVal == "199"){
        app.lookup("grdActn").focusCell(rowIdx, "MKCTT_PLACE_ETC_NM");
    }else if(newVal != "199"){
        app.lookup("grdActn").setCellValue(rowIdx, "MKCTT_PLACE_ETC_NM", null);
    }
    app.lookup("grdActn").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb4SelectionChange(e){
    var cmb4 = e.control;
    
    var newSel = e.newSelection;
    var newVal = newSel[0].value;   
    
    var rowIdx = app.lookup("grdActn").getSelectedRowIndex();
    if(newVal == "99"){
        app.lookup("grdActn").focusCell(rowIdx, "RUAW_LVING_PLACE_ETC_NM");
    }else if(newVal != "99"){
        app.lookup("grdActn").setCellValue(rowIdx, "RUAW_LVING_PLACE_ETC_NM", null);
    }   
    app.lookup("grdActn").redraw();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_ACTN_TYPE_SE_CDSelectionChange(e){
    var cmb_ACTN_TYPE_SE_CD = e.control;
    
    var rowIndex = app.lookup("grdActn").getSelectedRowIndex();
    var sActnTypeSeCd = app.lookup("grdActn").getRow(rowIndex).getRowData().ACTN_TYPE_SE_CD;
    
    if(sActnTypeSeCd == "01" || sActnTypeSeCd == "99"){
        app.lookup("grdActn").setCellValue(rowIndex, "ACTN_TYPE_DTL_SE_CD", null);
        app.lookup("grdActn").setCellValue(rowIndex, "ACTN_ETC_CN", null);
        
        if(sActnTypeSeCd == "99"){
            app.lookup("grdActn").focusCell(rowIndex, "ACTN_ETC_CN");
        }
    }else{
        app.lookup("grdActn").setCellValue(rowIndex, "ACTN_ETC_CN", null);
    }
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb_TRPR_NMClear(e){
    var sipb_TRPR_NM = e.control;
    
    var nIdx = app.lookup("grdActn").getSelectedRowIndex();
    app.lookup("dsActn").deleteRow(nIdx);
}
