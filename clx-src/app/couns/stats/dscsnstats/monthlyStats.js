/************************************************
 * @파일명 : monthlyStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 18. 오전 9:13:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 10. Cha.Yoon.Hee
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var moGridInit = null;

//=================================================================================
// [Function]
//================================================================================= 

function checkDate() {
    
    var startDate = app.lookup("cmnDaterangePickerConDate").startDate;
    var endDate = app.lookup("cmnDaterangePickerConDate").endDate;
    
    var startYm = startDate.substr(0, 6);
    var endYm = endDate.substr(0, 6);
    var ii = 0;
    var ym = startYm;
    for(ii = 1; Number(ym) < Number(endYm); ii++) {
        if ( ii == 1 ) continue;
        var mm = ym.substr(4, 2);
        if ( mm == 12 ) ym = (Number(ym.substr(0, 4))+1)+'01';
        else ym = (Number(ym.substr(0, 6))+1)+'';
        if ( ii > 12 ) {
            util.Msg.notify(app, "WRN-M012");   //기간을 확인해 주세요.
            return false;
        }
    }
    return true;

}

function doCreateTab() {
    console.log("1 doCreateTab : 0 ");
    
    var startDate = app.lookup("cmnDaterangePickerConDate").startDate;
    var endDate = app.lookup("cmnDaterangePickerConDate").endDate;
    

    var tabFolder = app.lookup('tab');
    var tabItems = tabFolder.getTabItems();
    for (var i = 1; i < tabItems.length; i++) {
        tabFolder.removeTabItem(tabItems[i]);
    }
    
    var aaa = function(i, startm, endm, years) {
        var _id = years + ( i<10?'0'+i:i );        
        var voTabItem = new cpr.controls.TabItem();
        voTabItem.text = years + '년 ' + i + '월';
        var embeddedApp_1 = new cpr.controls.EmbeddedApp("embapp_" + _id);
        cpr.core.App.load("app/couns/stats/dscsnstats/monthlyStatsDetail", function(app2) {
            if (app2) {
                embeddedApp_1.app = app2;
                voTabItem.content = embeddedApp_1;
                voTabItem.id = 'tabItem' + _id;
                voTabItem.userAttr("yearMonth", _id);
                tabFolder.addTabItem(voTabItem);                
                i++;
                if (i <= endm) {
                    aaa(i, startm, endm, years);
                }else{
                    tabFolder.setSelectedTabItem(tabFolder.getTabItems()[0]);
                }
            }
        });
    }
    
    if (startDate.substr(0, 4) == endDate.substr(0, 4)) {
        var startm = startDate.substr(4, 2) - 0;
        var endm = endDate.substr(4, 2) - 0;
        var i = startm;
        aaa(i, startm, endm, startDate.substr(0, 4));
    } else {
        var startm = startDate.substr(4, 2) - 0;
        var endm = endDate.substr(4, 2) - 0;
        var i = startm;
        aaa(i, startm, '12', startDate.substr(0, 4));
        i = 1;
        aaa(i, '1', endm, endDate.substr(0, 4));        
    }
}

function doCreateColumn(){
    app.lookup("grdMainList").init(moGridInit);
    
    var grdList = app.lookup("grdMainList");
    
    var colIdx = 2;
//    var rowIdx = 1;
    
    //그리드 컬럼 동적 생성 ( 12개월까지만 )
    var startDate = app.lookup("cmnDaterangePickerConDate").startDate;
    var endDate = app.lookup("cmnDaterangePickerConDate").endDate;
            console.log("startDate : ", startDate);
            console.log("endDate : ", endDate);
    var startm = startDate.substr(4, 2) - 0;
    var endm = endDate.substr(4, 2) - 0;
            console.log("startm : ", startm);
            console.log("endm : ", endm);
    if (startDate.substr(0, 4) == endDate.substr(0, 4)) {       
        for(var i=startm;i<=endm;i++){
            _addCol(grdList, colIdx, "A" + startDate.substr(0, 4) + (i<10?('0'+i):i));            
            colIdx++;            
        }        
    }else{
        for(var i=startm;i<=12;i++){
            console.log("1 startDate : "+startDate.substr(0, 4) + (i<10?('0'+i):i));
            _addCol(grdList, colIdx, "A" +startDate.substr(0, 4) + (i<10?('0'+i):i));            
            colIdx++;            
        }  
        for(var i=1;i<=endm;i++){
            console.log("2 startDate : "+startDate.substr(0, 4) + (i<10?('0'+i):i));
            _addCol(grdList, colIdx, "A" +startDate.substr(0, 4) + (i<10?('0'+i):i));            
            colIdx++;            
        }          
    }
    console.log("합계 : ");
    _addCol(grdList, colIdx, "SSUM");            
    colIdx++;            
        
}

/**
 * 
 * @param {cpr.controls.Grid} grdList
 * @param {Number} colIdx
 * @param {any} colNm
 */
function _addCol(grdList, colIdx, colNm){
    console.log(colNm);
    grdList.addColumn({
        // 1. 추가 컬럼의 width
        columnLayout: [{
            width: "100px"
        }],
        // 2. 추가 컬럼의 header정보
        // - rowIndex는 헤더 컬럼의 로우 인덱스이며 한줄일경우에 0
        // - colIndex는 0부터 시작 순번컬럼과 기본컬럼이 있으므로 +2부터 시작
        // - configurator.text는 그리드 헤더에 표현될 label 입니다.
        header: [{
            constraint: {
                rowIndex: 0,
//                colIndex: rowIdx,
                colIndex: colIdx,
                colSpan: 1,
                rowSpan: 1
            },
            configurator: function(configurator) {
                if (colNm == "SSUM") {
                    configurator.text = '합 계';
                } else {
                    configurator.text = colNm.substr(1,4)+"-"+colNm.substr(5,2);
                } 
            }
        }],
        // 3. 추가 컬럼의 detail 정보
        // - configurator.columnName는 그리드에 바인딩될 데이터 셋의 컬럼명입니다.
        detail: [{
            constraint: {
                rowIndex: 0,
                colIndex: colIdx,
                colSpan: 1,
                rowSpan: 1
            },
            configurator: function(configurator) {
                configurator.columnName = colNm;
                configurator.control = (function(){
                    var numberEditor_1 = new cpr.controls.NumberEditor("nbe1");
                    numberEditor_1.spinButton = false;
                    numberEditor_1.bind("value").toDataColumn(colNm);
                    return numberEditor_1;
                })();
                configurator.controlConstraint = {};
            }
        }],
        footer: [{
            constraint: { 
                rowIndex: 0, 
                colIndex: colIdx, 
                colSpan: 1, 
                rowSpan: 1
            },
            configurator: function (configurator) {
                
                    configurator.expr = "getSum('" + colNm + "')";
                    configurator.control = (function(){
                        var numberEditor_1 = new cpr.controls.NumberEditor("nbe1");
                        numberEditor_1.spinButton = false;
                        numberEditor_1.format = "s#,##0";
                        return numberEditor_1;

//                        var output = new cpr.controls.Output(colNm);
//                        output.dataType = "number";
//                        output.formt = "s#,##0";
//                        output.style.css({
//                            "text-align" : "right"
//                        });
//                        return output;
                        
                    })();
                    configurator.controlConstraint = {};
            }
        }]
    });        
}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus) {
    
    if ( !checkDate() ) return;
    
    doCreateTab();
    doCreateColumn();
    
    //조회 서브미션 호출
    	util.Submit.send(app, "subList", function(pbSuccess){
    		if(pbSuccess) {
                app.lookup("cmnchartbar1").pushData();
    			//조회되었습니다.
                util.Msg.notify(app, "INF-M001");
//                console.log(app.lookup("dsList").getRowDataRanged());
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
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    app.lookup("comFormSplit1").clickSplitBtn();
    // 그리드 초기값 저장
    moGridInit = app.lookup("grdMainList").getInitConfig();
    
    app.lookup("dmSearch").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("endDate", moment().format("YYYYMMDD"));
    util.Control.redraw(app, "grpSearch");

    doList();    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch( /* cpr.events.CUIEvent */ e) {
    
    //	// 그리드 데이터 변경사항 체크
    //	if (util.Grid.isModified(app, "grdId", "CRM")) {
    //		return false;
    //	}
    
    // 조회조건 유효성 체크
//    if (!util.validate(app, "grpSearch")) return false;
    
    //	doList('', function(){
    //	    app.lookup("embapp").setAppProperty("startDate", null);
    //        app.lookup("embapp").setAppProperty("endDate", null);
    //        
    //	    app.lookup("embapp").setAppProperty("startDate", app.lookup("cmnDaterangePickerConDate").startDate);
    //	    app.lookup("embapp").setAppProperty("endDate", app.lookup("cmnDaterangePickerConDate").endDate);
    //	});

//    console.log("onBtnSearchSearch");
    doList();
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick( /* cpr.events.CMouseEvent */ e) {
    
    util.DataMap.reset(app, "dmSearch");
    app.lookup("dmSearch").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("endDate", moment().format("YYYYMMDD"));
    app.lookup("rdbMemType").value = '';
    app.lookup("rdbGender").value = '';
    app.lookup("rdbSel").value = '1';

    util.Control.setVisible(app, true, ["opt3", "rdbMemType"]);
    util.Control.setVisible(app, true, ["opt4", "rdbGender"]);
    
    util.DataSet.clear(app,  "dsList");
    util.DataSet.clear(app,  "dsChartList");
    
    util.Control.redraw(app, "grpSearch");
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
//function onBtnSearchSearch2(/* cpr.events.CUIEvent */ e){
//    /** 
//     * @type udc.com.comBtnSearch
//     */
//    debugger;
//    var btnSearch = e.control;
//    
//}



/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTabSelectionChange(e){
    
    console.log("onTabSelectionChange .......");
    var tab = e.control;
    console.log(e.newSelection);
    var _id = e.newSelection.userAttr('yearMonth');
    console.log("_id DDD : "+_id);
    if(!_id) return;
    //탭화면은 화면이 활성화 될때 app이 로딩 되므로 강제로 활성화 시켜 데이터 넘겨줌                
    app.lookup('embapp_' + _id).forceRun(function() {
        app.lookup('embapp_' + _id).setAppProperty("title", null);
        app.lookup('embapp_' + _id).setAppProperty("yearMonth", null);
        app.lookup('embapp_' + _id).setAppProperty("writeType", null);
        app.lookup('embapp_' + _id).setAppProperty("memType", null);
        app.lookup('embapp_' + _id).setAppProperty("gender", null);
        app.lookup('embapp_' + _id).setAppProperty("end", null);
        app.lookup('embapp_' + _id).setAppProperty("title", _id.substr(0,4) + '년 ' + _id.substr(4,2) + '월');
        app.lookup('embapp_' + _id).setAppProperty("yearMonth", _id);
        app.lookup('embapp_' + _id).setAppProperty("writeType", app.lookup("dmSearch").getValue("writeType"));
        app.lookup('embapp_' + _id).setAppProperty("memType", app.lookup("dmSearch").getValue("memType"));
        app.lookup('embapp_' + _id).setAppProperty("gender", app.lookup("dmSearch").getValue("gender"));    
        app.lookup('embapp_' + _id).setAppProperty("end", "Y");                
    });
    
}

/*
 * 그리드에서 row-dblclick 이벤트 발생 시 호출.
 * detail이 row를 더블클릭 한 경우 발생하는 이벤트.
 */
function onGrdMainListRowDblclick(e){
    var grdMainList = e.control;
    app.lookup("comFormSplit1").clickSplitBtn();
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb1SelectionChange(e){
    var rdb1 = e.control;
    
    var newItemVal = e.newSelection.value;
    
    if (newItemVal == "2") {
        app.lookup("rdbMemType").value = '';
        util.Control.setVisible(app, false, ["opt3", "rdbMemType"]);  // 회원여부
    } else {
        util.Control.setVisible(app, true, ["opt3", "rdbMemType"]);
    }
    util.Control.setVisible(app, true, ["opt4", "rdbGender"]);
    
}

/*
 * 라디오 버튼에서 selection-change 이벤트 발생 시 호출.
 * 라디오버튼 아이템을 선택하여 선택된 값이 저장된 후에 발생하는 이벤트.
 */
function onRdb2SelectionChange(e){
    var rdb2 = e.control;

    var newItemVal = e.newSelection.value;
    
    if (newItemVal == "B") {
        app.lookup("rdbGender").value = '';
        util.Control.setVisible(app, false, ["opt4", "rdbGender"]);  // 성별
    } else {
        util.Control.setVisible(app, true, ["opt4", "rdbGender"]);
    }
    
}

