/************************************************
 * @파일명 : ResrceOrganizationView.js
 * @프로그램명 :  
 * @작성자 : Gyu.Ha.Baek
 * @작성일자: 2023. 09. 01. 오후 18:37:00
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * [2023-09-04, Gyu.Ha.Baek] PRE 반영
 ************************************************/
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    var initValue = app.getHostProperty("initValue");

    var dmListParam = app.lookup("dmListParam");

    util.Submit.send(app, "subOnload", function(pbSuccess) {
        
        if (pbSuccess) {
            var cmb2 = app.lookup("cmb2");            
            cmb2.value = "U01";
            cmb2.readOnly = true;
            doList();
        }
        
    });
    
    util.Submit.send(app, "subOn2", function(pbSuccess) {
        if (pbSuccess) {
        }
    });
    
}

//=================================================================================
// [Function]
//=================================================================================

// 목록 조회
function doList(){
    
    util.Submit.send(app, "subOrganization", function(pbSuccess) {
        if (pbSuccess) {
//            util.Msg.notify(app, "INF-M001");
            util.Control.redraw(app, "grpData");
        }
    });
    
}

function sggSelect(cptvSeCd){
    
    // 2022-09-22 YOO.CHI.HOON
    if (ValueUtil.isNull(cptvSeCd)) return false;     // 시도구분코드
    
    var vcLv1Cmb = app.lookup("cmb_CTPV_NM");        // 시도콤보박스
    var vcLv2Cmb = app.lookup("cmb_SGG_NM");         // 시군구콤보박스
    
    vcLv2Cmb.setFilter("value == '' || getValue('CTPV_SE_CD') =='" + cptvSeCd + "'");
    
    if (vcLv1Cmb.value == "36"){            //세종특별자치시
        util.Control.setEnable(app, false, "cmb_SGG_NM");
    }else{
        util.Control.setEnable(app, true , "cmb_SGG_NM");
    }
    // 시도구분코드 변경시 시군구 콤보 초기화
    vcLv2Cmb.putValue("");    
}

//=================================================================================
// [Control Setting]
//=================================================================================

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){

    var dmListParam = app.lookup("dmListParam");
    if (
        (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
        (dmListParam.getValue("SGG_CD") == null || dmListParam.getValue("SGG_CD") == "") &&
        (dmListParam.getValue("CTPV_CD") == null || dmListParam.getValue("CTPV_CD") == "") &&
        (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
    ){
        util.Msg.alert(app, "검색 값이 없습니다.");
        return;
    }
    
    // 목록 조회
    doList();

}


/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btnReset = e.control;

    var cmb_CTPV_NM = app.lookup("cmb_CTPV_NM");
    cmb_CTPV_NM.value = "";

    var cmb_SGG_NM = app.lookup("cmb_SGG_NM");
    cmb_SGG_NM.value = "";

    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";

    var ipb1 = app.lookup("ipb1");
    ipb1.value = "";
    
}

/*
 * 인풋 박스에서 keydown 이벤트 발생 시 호출.
 * 사용자가 키를 누를 때 발생하는 이벤트.
 */
function onIpb1Keydown(e){
    var ipb1 = e.control;

    if (e.keyCode == 13) {

        var dmListParam = app.lookup("dmListParam");

        if (
            (dmListParam.getValue("unitSystem") == null || dmListParam.getValue("unitSystem") == "") &&
            (dmListParam.getValue("SIDO_CD") == null || dmListParam.getValue("SIDO_CD") == "") &&
            (dmListParam.getValue("CTPV_CD") == null || dmListParam.getValue("CTPV_CD") == "") &&
            (dmListParam.getValue("orgName") == null || dmListParam.getValue("orgName") == "")
        ) {
            util.Msg.alert(app, "검색 값이 없습니다.");
            return;
        }

        doList();
        
    }
}

/*
 * "닫기" 버튼(btn8)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn8Click2(e){

    var btn8 = e.control;
    app.close();
}

/*
 * "선택" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick2(e){
    var btnSave = e.control;
    var grd1 = app.lookup("grdList");
    if(grd1.getSelectedRowIndex() != -1){
        
        var row = grd1.getSelectedRow().getRowData();        
        var dmReturn = app.lookup("dmReturn");
        dmReturn.build(row);        
        app.getHost().returnValue = dmReturn;        
        app.close();
        
    }else{
        
        util.Msg.alert(app, "항목을 선택해주시기 바랍니다.");
        return false;
            
    }
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){

    var btnSearch = e.control;
    util.DataMap.reset(app, "dmListParam");
    var cmb2 = app.lookup("cmb2");            
    cmb2.value = "U01";
    cmb2.readOnly = true;
    util.Control.redraw(app, ["grpSearch"]);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_CTPV_NMSelectionChange(e){   
    var cmb_CTPV_NM = e.control;    
    sggSelect(cmb_CTPV_NM.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb_SGG_NMSelectionChange(e){
    var cmb_SGG_NM = e.control;    
    var vcCtpvSeCd = app.lookup("dmListParam").getValue("CTPV_SE_CD");
}

/*
 * 루트 컨테이너에서 keyup 이벤트 발생 시 호출.
 * 사용자가 키에서 손을 뗄 때 발생하는 이벤트. 키코드 관련 상수는 {@link cpr.events.KeyCode}에서 참조할 수 있습니다.
 */
function onBodyKeyup(e){
    var group = e.control;
    
    if(e.keyCode == cpr.events.KeyCode.ENTER) {
        onBtnSearchSearch();
    }    
}

/*
 * 사용자 정의 컨트롤에서 pagechange 이벤트 발생 시 호출.
 * 페이지 변경 후 이벤트
 */
function onComPageIndex1Pagechange(e){
    var comPageIndex1 = e.control;
    
    onBtnSearchSearch();
}
