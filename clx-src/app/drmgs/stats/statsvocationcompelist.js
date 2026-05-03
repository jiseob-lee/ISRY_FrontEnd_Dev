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
    var dsList = app.lookup("dsList");
    var stg2Sum = 0;
    var stg3Sum = 0;
    var stg4Sum = 0;
    var stg5Sum = 0;
    //ValueUtil.fixNumber(
    for(var i = 0; i < dsList.getRowCount(); i++){
        stg2Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG2_FNSH_CNT"));
        stg2Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG2_FAILR_CNT"));
        stg3Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG3_FNSH_CNT"));
        stg3Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG3_FAILR_CNT"));
        stg4Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG4_FNSH_CNT"));
        stg4Sum += ValueUtil.fixNumber(dsList.getValue(i, "STG4_FAILR_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "FOUND_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "JOB_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "JOB_CNT1"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "NEIL_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "PACKAGE_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "NTN_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "PRVATE_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "UNIVA_CNT"));
        stg5Sum += ValueUtil.fixNumber(dsList.getValue(i, "CERTI_CNT"));
        dsList.setValue(i, "STG2_SUM", stg2Sum);
        dsList.setValue(i, "STG3_SUM", stg3Sum);
        dsList.setValue(i, "STG4_SUM", stg4Sum);
        dsList.setValue(i, "STG5_SUM", stg5Sum);
        stg2Sum = 0;
        stg3Sum = 0;
        stg4Sum = 0;
        stg5Sum = 0;
    }
    util.Control.redraw(app, "grdList");
}
