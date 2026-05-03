/************************************************
 * @파일명 : aimnsTrainessCost.js
 * @프로그램명 :  
 * @작성자 : You Minsang
 * @작성일자: 2022. 3. 16. 오전 10:05:30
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
function doList(psStatus) {
    
    //조회 서브미션 호출
    util.Submit.send(app, "subList", function(pbSuccess) {
        if (pbSuccess) {
            
            // 데이터에 따라 그리드 컬럼 visible 처리
            setVisibleColumn();
            
            if (psStatus == "save") {
                //갱신된 데이터가 조회되었습니다.
                util.Msg.notify(app, "INF-M005");
            } else {
                //조회되었습니다.
                util.Msg.notify(app, "INF-M001");
            }
        }
    });
}

/**
 * 조회된 피벗데이터에 따른 그리드 컬럼 visible 처리
 */
function setVisibleColumn() {
    
    var vcGrdList = app.lookup("grdList");
    var voDsTarinessCostList = app.lookup("dsTrainessCostList");
    var vsSearchMonth = util.DataMap.getValue(app, "dmSearchParam", "strMonth");
    var vaNullColNm = [];
    
    // 컬럼 visible 초기화
    vcGrdList.detail.getCellIndices().forEach(function(cellIdx) {
        vcGrdList.columnVisible(cellIdx, true);
    });
    
    if (vsSearchMonth == "total") {
        // 컬럼 전체의 데이터가 null인 값을 체크하여 컬럼 visible 처리
        
        voDsTarinessCostList.getRowDataRanged().forEach(function(rowData) {
            
            if (vaNullColNm.length > 0) {
                vaNullColNm = vaNullColNm.filter(function(colNm) {
                    return ValueUtil.isNull(rowData[colNm]);
                });
            } else {
                vaNullColNm = voDsTarinessCostList.getColumnNames().filter(function(colNm) {
                    return ValueUtil.isNull(rowData[colNm]);
                });
            }
        });
        
        vaNullColNm.forEach(function(colNm) {
            var vnCellIdx = vcGrdList.getCellIndex(colNm)
            vcGrdList.columnVisible(vnCellIdx, false);
        });
    } else {
        
        vaNullColNm = voDsTarinessCostList.getColumnNames().filter(function(colNm) {
            var vsColInfo = voDsTarinessCostList.getHeader(colNm).getInfo();
            
            if (!ValueUtil.isNull(vsColInfo) && vsColInfo != vsSearchMonth + "월") {
                return colNm;
            }
        });
    }
    
    vaNullColNm.forEach(function(colNm) {
        var vnCellIdx = vcGrdList.getCellIndex(colNm)
        vcGrdList.columnVisible(vnCellIdx, false);
    });
}
//=================================================================================
// [Control Event Function]
//=================================================================================

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    doList();
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    // 그리드 데이터 변경사항 체크
    if (util.Grid.isModified(app, "grdId", "CRM")) {
        return false;
    }
    
    // 조회조건 유효성 체크
    if (!util.validate(app, "grpSearch")) return false;
    
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearchParam");
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch2( /* cpr.events.CUIEvent */ e) {
    /** 
     * @type udc.com.comBtnSearch
     */
    var btnSearch = e.control;
    
    doList();
}


/*
 * "3월 신청" 버튼(btn16)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn16Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn16 = e.control;
    
    alert("3월 신청");
}


/*
 * "4월 신청" 버튼(btn17)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn17Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var btn17 = e.control;
    
    alert("4월 신청");
}


/*
 * 그리드에서 rowgroup-click 이벤트 발생 시 호출.
 * Grid의 RowGroup 클릭시 발생하는 이벤트.
 */
function onGrdListRowgroupClick(/* cpr.events.CGridMouseEvent */ e){
    /** 
     * @type cpr.controls.Grid
     */
    var grdList = e.control;
    
    // 실제 클릭된 cellIndex로 column 반환
    var voCol = grdList.getRowGroup("EX_NAME", "gfooter").getColumn(e.cellIndex);
    var vcCtrl = voCol.control;
    
    if(vcCtrl instanceof cpr.controls.Button){
        
        // 바인딩 컬럼명을 반환받기 위한 colIndex 반환        
        var vnColIdx = voCol.colIndex;
        var vsColNm = grdList.detail.getColumn(vnColIdx).columnName;
        var vnCostSum = e.rowgroup.getSum(vsColNm);
                
        var exNm = util.DataSet.getValue(app, "dsTrainessCostList", e.rowgroup.startRowIndex, "EX_NAME");
        alert(exNm + " " +vcCtrl.value + " " + vnCostSum + "원");
    }
    
}
