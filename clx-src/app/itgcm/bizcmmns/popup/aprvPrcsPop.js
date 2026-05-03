/************************************************
 * @파일명 : itgcm_sc_std_.012.js
 * @프로그램명 :  
 * @작성자 : Kong.Moon.Soo
 * @작성일자: 2022. 2. 17. 오후 12:44:56
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
//날짜설정
var vsFormat      = app.getAppProperty("format");
var vdTodayDate   = moment().format(vsFormat);                              // 오늘일자
var vsToday       = moment().subtract(0, "months").format("YYYYMMDD");      // 오늘일자(YYYYMMDD)

// 2023-04-03 팝업 호출 시 승인자 정보 자동 셋팅을 위한 정보
var enfsnNo       = util.Auth.getUserInfo(app, "ENFSN_NO");                 // 종사자번호
var userNm        = util.Auth.getUserInfo(app, "USER_NM");                  // 사용자명

var moPgmVisibleRowIdx = {
    "def": [0, 1, 2], // 기본 visible 처리 row
    "2" : [0, 1], // 승인
    "3" : [0, 2], // 반려
};
//=================================================================================
// [Function]
//================================================================================= 	

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
    
    // 유효성 체크
    if (!util.validate(app, "grpData")) return false;

    var voDsSet = app.lookup("dsAprvPrcs");
    var sStts   = app.lookup("cmbAprvSttsSwCd").value;
    var sAprvCn = app.lookup("ipbAprvCn").value;
    var sRjctCn = app.lookup("ipbRjctCsCn").value;
    
    if(sStts == "2" && sAprvCn == "") {
        util.Msg.alert(app, "승인사유를 입력해주십시요.");
        return false;
    } else if(sStts == "3" && sRjctCn == "") {
        util.Msg.alert(app, "반려사유를 입력해주십시요.");
        return false;
    }
//    alert(voDsSet.getRowCount());
    for(var i=0; i<voDsSet.getRowCount(); i++) {
        voDsSet.setValue(i, "APRV_STTS_SE_CD", app.lookup("dmParam").getValue("APRV_STTS_SE_CD"));  //승인상태구분코드    
        voDsSet.setValue(i, "AUTZR_NO"       , app.lookup("dmParam").getValue("AUTZR_NO"));         //승인자번호   
        voDsSet.setValue(i, "APRV_DT"        , app.lookup("dmParam").getValue("APRV_DT"));          //승인일자    
        voDsSet.setValue(i, "RJCT_CS_CN"     , app.lookup("dmParam").getValue("RJCT_CS_CN"));       //반려사유    
        voDsSet.setValue(i, "APRV_CN"        , app.lookup("dmParam").getValue("APRV_CN"));          //승인내용    
    }
    
    // 저장 서브미션 호출
    util.Submit.send(app, "subSave", function(pbSuccess){
        
        if(pbSuccess){
            app.close();
        } else {
            util.Msg.alert(app, "승인(반려)처리 실패.");
            return false;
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
        
        /*
         * TODO 전달받은 initValue를 처리합니다.
         * 바인딩된 데이터 셋, 맵에 initValue를 담아서 화면에 표시할 경우 redraw동작이 필요합니다. 
         */
        var dsAprvPrcs = app.lookup("dsAprvPrcs");
        dsAprvPrcs.clear();
        
        for(var i=0; i<voInitValue.length; i++) {
            dsAprvPrcs.addRow();
            dsAprvPrcs.setValue(i, "RESRCE_NO", voInitValue[i]["RESRCE_NO"]); //자원번호
        }
    }
    var dmParam = app.lookup("dmParam");
    dmParam.setValue("APRV_DT", vsToday);
    dmParam.setValue("AUTZR_NO", enfsnNo);
    dmParam.setValue("AUTZR_NM", userNm);
    util.Control.redraw(app, "grpData");
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(/* cpr.events.CSelectionEvent */ e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var vcCmb  = app.lookup("cmbAprvSttsSwCd");
    var cbVal  = vcCmb.value;
    
    var vcGrpDefFormLot = app.lookup("grpDefForm").getLayout();
    
    // Row Visible 초기화
    moPgmVisibleRowIdx.def.forEach(function(idx) {
        vcGrpDefFormLot.setRowVisible(idx, false);
    });
    
    // 서비스 유형에 따라 Row Visible 처리
    moPgmVisibleRowIdx[cbVal].forEach(function(idx) {
        vcGrpDefFormLot.setRowVisible(idx, true);
    });
    
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){
    //종사자 조회
    var sipb1 = e.control;
    //종사자(강사)검색
    util.Dialog.open(app, "app/itgcms/syscmmn/popup/WorkerSingle", "종사자검색", 1200, 670, function(e) {

        var dialog = e.control;
        var voReturnVal = dialog.returnValue;

        if(!ValueUtil.isNull(voReturnVal)){
            var dmParam = app.lookup("dmParam");
            //리턴값 설정
            dmParam.setValue("AUTZR_NM", voReturnVal.getValue("FLNM"));      //종사자명(FLNM_ENCPT)
            dmParam.setValue("AUTZR_NO", voReturnVal.getValue("MEMBER_NO")); //종사자번호(MEMBER_NO)
            util.Control.redraw(app, "grpDefForm");

        }

    });
    
}

/*
 * 서치 인풋에서 clear 이벤트 발생 시 호출.
 * Searchinput에서 esc키 또는 클리어버튼을 클릭하여 인풋의 값이 Clear될때 발생하는 이벤트
 */
function onSipb1Clear(e){
    //승인자명 초기화
    var sipb1 = e.control;
    sipb1.value = "";
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    doSave();
    
}


/*
 * "취소" 버튼(btnClose)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnCloseClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnClose = e.control;
    app.close();
    
}
