/************************************************
 * @파일명 : statsvocationcompelist.js
 * @프로그램명 :  
 * @작성자 : Cha.Yoon.Hee
 * @작성일자: 2022. 6. 17. 오후 2:34:18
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
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(){

    //조회 서브미션 호출
    
    util.Submit.send(app, "subList", function(pbSuccess){
        if(pbSuccess) {
            cntSum();            
            util.Msg.notify(app, "INF-M001");
        }
    });
    
}

/**
 * 상세 팝업 호출
 */
function openDetailPopup(){
    
    util.Dialog.open(app, "appId", "appTitle" , 940, 760, function(/*cpr.events.CUIEvent*/ e){
        
        /*
         * 다이얼로그 close 이벤트 핸들러(닫기 동작시 반환되는 값에 대한 처리)
         * 다이얼로그가 이미 닫혀진 상태이기 때문에 다이얼로그 관련 이벤트리스너는 발생하지 않습니다.
         */        
        /**@type cpr.controls.Dialog*/
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        
        /*
         * returnValue 처리
         * returnValue가 단일값을 경우 그대로 사용할 수 있으며, JSON 데이터일 경우 key값을 통해 value를 받을 수 있습니다. 
         */        
        if(!ValueUtil.isNull(returnValue)){
            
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
    
    // 화면 구성시 필요한 데이터 조회
    util.Submit.send(app, "subRegion", function(pbSuccess){
        if(pbSuccess){
            app.lookup("cmndaterangecombo1").resetDate();
            util.Submit.send(app, "subOnload", function(pbSuccess){
                if(pbSuccess){
                    app.lookup("cbg1").selectAllItems();
                    util.Control.redraw(app, "grpSearch");
                }
            });
        }
    });
    
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    // 조회조건 유효성 체크
    //if(!util.validate(app, "grpSearch")) return false;
    var dmSearch = app.lookup("dmSearch");
    if(ValueUtil.isNull(dmSearch.getValue("SEARCH_TYPE"))){
        util.Msg.alert(app, "조회 구분을 선택하세요.");
        return;
    }
    if(ValueUtil.isNull(dmSearch.getValue("SRT_DT")) || ValueUtil.isNull(dmSearch.getValue("END_DT"))){
        util.Msg.alert(app, "조회 일/기간을 선택하세요.");
        return;
    }
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
        
    util.DataMap.reset(app, "dmSearch");
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbInqSprtnSelectionChange(e){
    var rdbInqSprtn = e.control;
    app.lookup("cmndaterangecombo1").visible = true;
    app.lookup("cmndaterangecombo1").setTerm(rdbInqSprtn.value);
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb1SelectionChange(e){
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmb1 = e.control;
    var cmb2 = app.lookup("cmb2");
    cmb2.value = "";
    var dsRegion2 = app.lookup("dsRegion2");
    filterSet(dsRegion2, "CTPV_SE_CD", cmb1.value);
    setInstNo();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmb2SelectionChange(e){
    setInstNo();
}

/*
 * dataSet에 setFilter
 */
function filterSet(dataSet, strColumn, strFilter){
    dataSet.setFilter(strColumn + " == '" + strFilter + "'");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch(e){
    var comSearchInput = e.control;
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    
    var dmSearch = app.lookup("dmSearch");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));
            app.lookup("cmb1").value = "";
            app.lookup("cmb1").enabled = false;
            app.lookup("cmb2").value = "";
            app.lookup("cmb2").enabled = false;
        }
        util.Control.redraw(app, "grp38");
    });
    
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * 시도, 시군구 선택 값에 따라 기관 검색창 enable, value 설정
 */
function setInstNo(){
    var cmb1 = app.lookup("cmb1").value;
    var cmb2 = app.lookup("cmb2").value;
    var comSearchInput = app.lookup("comSearchInput");
    if(!ValueUtil.isNull(cmb1) || !ValueUtil.isNull(cmb2)){
        comSearchInput.enabled = false;
        comSearchInput.value = "";
    } else {
        comSearchInput.enabled = true;
    }
    util.Control.redraw(app, "grp38");
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearch2Search(e){
    doList();
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onComBtnSearch1Clear(e){
    var comBtnSearch1 = e.control;
    var comBtnSearch2 = e.control;
    var dmSearch = app.lookup("dmSearch");
    var comSearchInput = app.lookup("comSearchInput");
    dmSearch.setValue("SEARCH_TYPE", "");
    dmSearch.setValue("CTPV_CD", "");
    dmSearch.setValue("SGG_CD", "");
    dmSearch.setValue("INST_NO", "");
    dmSearch.setValue("INST_NM", "");
    dmSearch.setValue("SRT_DT", "");
    dmSearch.setValue("END_DT", "");
    app.lookup("cmndaterangecombo1").startDate = "";
    app.lookup("cmndaterangecombo1").endDate = "";
    comSearchInput.enabled = true;
    comSearchInput.value = "";
    app.lookup("cmndaterangecombo1").visible = false;
    
    // 조회조건 추가
    app.lookup("cbg1").selectAllItems();
    dmSearch.setValue("AGE_SE", "");
    dmSearch.setValue("SXDC_SE_CD", "");
    
    util.Control.redraw(app, "grpSearch");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onComSearchInputSearch2(e){
    var comSearchInput = e.control;
    var appid       = "app/itgcms/syscmmn/popup/OrganizationView";
    var headerTitle = "의뢰 기관 조회";
    var width       = 940;
    var height      = 760;
    
    var dmSearch = app.lookup("dmSearch");
    util.Dialog.open(app, appid, headerTitle, width, height, function(e) {
        
        var dialog = e.control;
        var voReturnVal = dialog.returnValue;
        
        if (!ValueUtil.isNull(voReturnVal)) {
            dmSearch.setValue("INST_NO", voReturnVal.getValue("INST_NO")); 
            dmSearch.setValue("INST_NM", voReturnVal.getValue("INST_NM"));
            app.lookup("cmb1").value = "";
            app.lookup("cmb1").enabled = false;
            app.lookup("cmb2").value = "";
            app.lookup("cmb2").enabled = false;
        }
        util.Control.redraw(app, "grp38");
    });
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdbInqSprtn2SelectionChange(e){
    var rdbInqSprtn2 = e.control;
    app.lookup("cmndaterangecombo1").resetDate();
    app.lookup("cmndaterangecombo1").visible = true;
    app.lookup("cmndaterangecombo1").setTerm(rdbInqSprtn2.value);
}

function cntSum(){
    var dsList   = app.lookup("dsList");
    var trprSum  = 0;
    var caseSum  = 0;
    var s0101Sum = 0;
    var s0102Sum = 0;
    var s0103Sum = 0;
    var s0104Sum = 0;
    var s0105Sum = 0;
    var s0106Sum = 0;
    var s0201Sum = 0;
    var s0202Sum = 0;
    var s0203Sum = 0;
    var s0204Sum = 0;
    var s0205Sum = 0;
    var s0206Sum = 0;
    var allSum   = 0;
    for(var i = 0; i < dsList.getRowCount(); i++){
        trprSum += ValueUtil.fixNumber(dsList.getValue(i, "M_TRPR_CNT"));
        trprSum += ValueUtil.fixNumber(dsList.getValue(i, "F_TRPR_CNT"));
        caseSum += ValueUtil.fixNumber(dsList.getValue(i, "M_CASE_CNT"));
        caseSum += ValueUtil.fixNumber(dsList.getValue(i, "F_CASE_CNT"));
        s0101Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0101_CNT"));
        s0101Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0101_CNT"));
        s0102Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0102_CNT"));
        s0102Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0102_CNT"));
        s0103Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0103_CNT"));
        s0103Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0103_CNT"));
        s0104Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0104_CNT"));
        s0104Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0104_CNT"));
        s0105Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0105_CNT"));
        s0105Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0105_CNT"));
        s0106Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0106_CNT"));
        s0106Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0106_CNT"));
        s0201Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0201_CNT"));
        s0201Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0201_CNT"));
        s0202Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0202_CNT"));
        s0202Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0202_CNT"));
        s0203Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0203_CNT"));
        s0203Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0203_CNT"));
        s0204Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0204_CNT"));
        s0204Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0204_CNT"));
        s0205Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0205_CNT"));
        s0205Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0205_CNT"));
        s0206Sum += ValueUtil.fixNumber(dsList.getValue(i, "M0206_CNT"));
        s0206Sum += ValueUtil.fixNumber(dsList.getValue(i, "F0206_CNT"));
        
        allSum = s0101Sum + s0102Sum + s0103Sum + s0104Sum + s0105Sum + s0106Sum +
                 s0201Sum + s0202Sum + s0203Sum + s0204Sum + s0205Sum + s0206Sum + 
                 ValueUtil.fixNumber(dsList.getValue(i, "COL0300_CNT")) + 
                 ValueUtil.fixNumber(dsList.getValue(i, "COL0400_CNT"));
                 
        dsList.setValue(i, "TRPR_SUM" , trprSum);
        dsList.setValue(i, "CASE_SUM" , caseSum);
        dsList.setValue(i, "S0101_SUM", s0101Sum);
        dsList.setValue(i, "S0102_SUM", s0102Sum);
        dsList.setValue(i, "S0103_SUM", s0103Sum);
        dsList.setValue(i, "S0104_SUM", s0104Sum);
        dsList.setValue(i, "S0105_SUM", s0105Sum);
        dsList.setValue(i, "S0106_SUM", s0106Sum);
        dsList.setValue(i, "S0201_SUM", s0201Sum);
        dsList.setValue(i, "S0202_SUM", s0202Sum);
        dsList.setValue(i, "S0203_SUM", s0203Sum);
        dsList.setValue(i, "S0204_SUM", s0204Sum);
        dsList.setValue(i, "S0205_SUM", s0205Sum);
        dsList.setValue(i, "S0206_SUM", s0206Sum);
        dsList.setValue(i, "ALL_SUM"  , allSum);
        trprSum  = 0;
        caseSum  = 0;
        s0101Sum = 0;
        s0102Sum = 0;
        s0103Sum = 0;
        s0104Sum = 0;
        s0105Sum = 0;
        s0106Sum = 0;
        s0201Sum = 0;
        s0202Sum = 0;
        s0203Sum = 0;
        s0204Sum = 0;
        s0205Sum = 0;
        s0206Sum = 0;
        allSum   = 0;
    }
    util.Control.redraw(app, "grdList");
}

/*
 * 체크 박스 그룹에서 selection-change 이벤트 발생 시 호출.
 * 체크박스 그룹의 아이템을 선택하여 변경한 값이 저장된 후에 발생하는 이벤트.
 */
function onCbg1SelectionChange(e){
    var cbg1 = e.control;
    console.log(cbg1.value);
}
