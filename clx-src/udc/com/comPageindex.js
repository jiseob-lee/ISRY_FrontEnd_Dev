/************************************************
 * comPageindex.js
 * Created at 2021. 12. 30. 오후 1:58:27.
 *
 * @author You Minsang
 ************************************************/

var util = createCommonUtil();

/*
 * Body에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    var vcPageIdxer = app.lookup("pageIndexer");
    
    // 로우 수 콤보박스 아이템 생성
    var vsCmbItem = app.getAppProperty("cmbRowCount");
    var vcCmbRowCnt = app.lookup("cmbRowCnt");
    
    if (ValueUtil.isNull(vsCmbItem)) {
        vsCmbItem = "20,50,100,500";
    }
//     vsCmbItem = "1,20,30";
//    vsCmbItem = "20,50,100";
    
    var vaCmbItem = ValueUtil.split(vsCmbItem, ",");
    
    vaCmbItem.forEach(function(value) {
        var item = new cpr.controls.Item(value + "건", value);
        vcCmbRowCnt.addItem(item);
    });
    
    vcCmbRowCnt.putValue(vaCmbItem[0]);
    
    /** @type cpr.data.DataMap */
    var voPageInfo = app.getAppProperty("pageInfo");
    var vnPageSize = app.getAppProperty("viewPageSize");
    
    if (voPageInfo == null || voPageInfo == undefined) return false;
    
    voPageInfo.addEventListener("load", function(e) {
        var vnTotCnt = voPageInfo.getValue("totalCount");
        var vnRowCnt = voPageInfo.getValue("pageRowCount");
        var vnPageIdx = voPageInfo.getValue("pageNo");
        
        var vnFirstPageNoOn = parseInt((vnPageIdx - 1) / vnPageSize) * vnPageSize + 1;
        vcPageIdxer.init(vnTotCnt, vnFirstPageNoOn, vnPageIdx);
        
        vcPageIdxer.viewPageCount = Number(vnPageSize);
        vcPageIdxer.currentPageIndex = Number(vnPageIdx);
        vcPageIdxer.pageRowCount = Number(vnRowCnt);
        
        if (app.getAppProperty("hasRealRowCount")) {
            var vnRealTotalCount = voPageInfo.getValue("realTotalCount");
            // 페이지가 없을경우 1번 기본표시
            if (Number(vnRealTotalCount) == 0) {
                vcPageIdxer.totalRowCount = 1;
            } else {
                vcPageIdxer.totalRowCount = Number(vnRealTotalCount);
            }
        } else {
            // 페이지가 없을경우 1번 기본표시
            if (Number(vnTotCnt) == 0) {
                vcPageIdxer.totalRowCount = 1;
            } else {
                vcPageIdxer.totalRowCount = Number(vnTotCnt);
            }
        }
        
        util.Control.redraw(app, "grpPaging");
        
    });
}

/*
 * 페이지 인덱서에서 before-selection-change 이벤트 발생 시 호출.
 * Page index를 선택하여 선택된 페이지가 변경되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change를 발생합니다.
 */
function onPageIndexBeforeSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /**
     * @type cpr.controls.PageIndexer
     */
    var pageIndex = e.control;
    
    checkSearchInfo();
    
    var selectionEvent = new cpr.events.CSelectionEvent("before-pagechange", {
        oldSelection: e.oldSelection,
        newSelection: e.newSelection
    });
    
    app.dispatchEvent(selectionEvent);
    
    // 기본처리가 중단되었을 때 변경을 취소함.
    if (selectionEvent.defaultPrevented == true) {
        e.preventDefault();
    }
}

/*
 * 페이지 인덱서에서 selection-change 이벤트 발생 시 호출.
 * Page index를 선택하여 선택된 페이지가 변경된 후에 발생하는 이벤트.
 */
function onPageIndexSelectionChange( /* cpr.events.CSelectionEvent */ e, mPageIndex) {
    /**
     * @type cpr.controls.PageIndexer
     */
    var pageIndex = e.control;
    
    if (e.newSelection < 100) {
        pageIndex.pageIndexWidth = "1fr";
    } else if (e.newSelection < 1000) {
        pageIndex.pageIndexWidth = "30px";
    } else if (e.newSelection < 10000) {
        pageIndex.pageIndexWidth = "35px";
    } else {
        pageIndex.pageIndexWidth = "40px";
    }
    
    /**
     * @type cpr.data.DataMap
     */
    console.log("e.newSelection = ", e.newSelection);
    console.log("e.oldSelection = ", e.oldSelection);
    var voPageInfo = app.getAppProperty("pageInfo");
    voPageInfo.setValue("pageNo", e.newSelection);
    
    var selectionEvent = new cpr.events.CSelectionEvent("pagechange", {
        oldSelection: e.oldSelection ? e.oldSelection : (mPageIndex - 1),
        newSelection: e.newSelection ? e.newSelection : mPageIndex
    });
    
    app.dispatchEvent(selectionEvent);
    
}

/*
 * 루트 컨테이너에서 property-change 이벤트 발생 시 호출.
 * 앱의 속성이 변경될 때 발생하는 이벤트 입니다.
 */
function onBodyPropertyChange( /* cpr.events.CPropertyChangeEvent */ e) {
    
    if (e.property == "viewPageSize") {
        app.lookup("pageIndexer").viewPageCount = e.newValue;
    }
    
}


/*
 * 콤보 박스에서 before-selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장되기 전에 발생하는 이벤트. 다음 이벤트로 selection-change가 발생합니다.
 */
function onCmbRowCntBeforeSelectionChange(e){
    var cmbRowCnt = e.control;
    
    checkSearchInfo();
}

/*
 * 콤보 박스에서 selection-change 이벤트 발생 시 호출.
 * ComboBox Item을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onCmbRowCntSelectionChange( /* cpr.events.CSelectionEvent */ e) {
    /** 
     * @type cpr.controls.ComboBox
     */
    var cmbRowCnt = e.control;
    
    var vnRowCnt = e.newSelection[0].value;
    
    /**
     * @type cpr.data.DataMap
     */
    var voPageInfo = app.getAppProperty("pageInfo");
    voPageInfo.setValue("pageRowCount", vnRowCnt);
    voPageInfo.setValue("pageNo", 1);
    
    var selectionEvent = new cpr.events.CSelectionEvent("pagechange", {});
    
    app.dispatchEvent(selectionEvent);
}

/**
 * 페이지 또는 페이지당 로우 카운트수 변경시 조회조건이 변경되어있으면 초기화 후 조회
 */
function checkSearchInfo(){
    var voHostAppIns = app.getHostAppInstance();
    var voSearchData = voHostAppIns.getAppProperty("_searchInfo");
    
    if(voSearchData){
        /**@type cpr.data.DataMap*/
        var voSearchMap = voSearchData["searchMap"];
        var vsBefSearchData = voSearchData["searchData"];
        
        var vsCurrentSearchData = JSON.stringify(voSearchMap.getDatas());       
        if(vsBefSearchData != vsCurrentSearchData){           
            voSearchMap.build(JSON.parse(vsBefSearchData));
        }
    }
}

