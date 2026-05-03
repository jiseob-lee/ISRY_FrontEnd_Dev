/************************************************
 * @파일명 : mobileTimeStats.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 19. 오전 11:47:24
 * @수정로그 : 
 * [일자, 수정자] 내용 
 * - 수정 : 2022. 6. 13. Cha.Yoon.Hee
 ************************************************/
 
//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();
var moGridInit = null;
var moGridInit5 = null;

/*
var userId = util.Auth.getUserInfo(app, "USER_ID");
var userNm = util.Auth.getUserInfo(app, "USER_NM");
var userAuth = util.Auth.getUserInfo(app, "AGENCY_CONTACTS");      //권한
*/
//=================================================================================
// [Function]
//================================================================================= 

/**
 * 날짜값 초기화
 * 
 */
function doInitDate(){

    var toDay = new Date();
    var a1 =  app.lookup("cmnDaterangePickerConDate");
    a1.startDate = toDay.getFullYear() + '0101';
    a1.endDate = toDay.getFullYear() + '' + ((toDay.getMonth() + 1)<10?'0'+ (toDay.getMonth() + 1):(toDay.getMonth() + 1))
         + ((toDay.getDate())<10?'0'+ (toDay.getDate()):(toDay.getDate()));

}

/**
 * 목록 데이터 조회
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){
    
    doCreateColumn();
    
    var dmSearch = app.lookup("dmSearch");   
    if(dmSearch.getValue("TABINDEX") == ""){
        dmSearch.setValue("TABINDEX", "1");    
    }else{        
        dmSearch.setValue("TABINDEX", psStatus);
    }
    console.log("TABINDEX:::::::::::::::" + dmSearch.getValue("TABINDEX"));
    console.log("DDD : doList");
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
            
            util.Tab.setSelectedTabItemById(app, "tab1", psStatus);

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
                
    }, initValue);   
}

//=================================================================================
// [Control Event Function]
//=================================================================================


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    // 그리드 초기값 저장
    moGridInit = app.lookup("grdList").getInitConfig();
    moGridInit5 = app.lookup("grdList5").getInitConfig();
	
	// 화면 구성시 필요한 데이터 조회
	util.Submit.send(app, "subOnload", function(pbSuccess){
		if(pbSuccess){
			
			util.Control.redraw(app, "rdbGender");
			
		}
	});

    doInitDate();   // 날짜값 초기화
    
//    var toDay = new Date();
//    var a1 =  app.lookup("cmnDaterangePickerConDate");
//    a1.startDate = toDay.getFullYear() + '0101';
//    a1.endDate = toDay.getFullYear() + '' + ((toDay.getMonth() + 1)<10?'0'+ (toDay.getMonth() + 1):(toDay.getMonth() + 1))
//         + ((toDay.getDate())<10?'0'+ (toDay.getDate()):(toDay.getDate()));


    doList();
	
}


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회버튼 클릭시 이벤트
 */
function onBtnSearchSearch(/* cpr.events.CUIEvent */ e){
    
    var btnSearch = e.control;
    
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");
    
    console.log("oTabIdex 999:::::::::::::::" + oTabIdex);

    doList(oTabIdex); // 조회	
}

/*
 * "초기화" 버튼(btnReset)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnResetClick(/* cpr.events.CMouseEvent */ e){
    
//    util.DataMap.reset(app, "dmSearch");
	
	//초기화 버튼 클릭시 처리하는 방법 
    app.lookup("dmSearch").reset();         //조건 초기화
    app.lookup("dmSearch").setValue("startDate", moment().format("YYYY0101"));
    app.lookup("dmSearch").setValue("endDate", moment().format("YYYYMMDD"));
    
    util.DataSet.clear(app,  "dsList");
        
    util.Control.redraw(app, "grpSearch");
//    app.lookup("dsList").clearData();       //그리드 데이터 초기화
//    app.lookup("grdList2").redraw();         //그리드 다시 그리기
    
	
}

/*
 * 사용자 정의 컨트롤에서 clear 이벤트 발생 시 호출.
 * 초기화 버튼 클릭시 이벤트
 */
function onBtnSearchClear(e){
    var btnSearch = e.control;
    
    doInitDate();   // 날짜값 초기화    
    doList();    
    
}

function doCreateColumn(){
    app.lookup("grdList").init(moGridInit);
    app.lookup("grdList5").init(moGridInit5);
    
    var grdList = app.lookup("grdList");
    var grdList5 = app.lookup("grdList5");
    
    var colIdx = 2;
//    var rowIdx = 1;
    
    //그리드 컬럼 동적 생성 ( 12개월까지만 )
    var startDate = app.lookup("cmnDaterangePickerConDate").startDate;
    var endDate = app.lookup("cmnDaterangePickerConDate").endDate;
            console.log("startDate : ", startDate);
            console.log("endDate : ", endDate);
    var startYM = startDate.substr(0, 6) - 0;
    var endYM = endDate.substr(0, 6) - 0;
    var startY = startDate.substr(0, 4) - 0;
    var endY = endDate.substr(0, 4) - 0;
    var startm = startDate.substr(4, 2) - 0;
    var endm = endDate.substr(4, 2) - 0;
            console.log("startm : ", startm);
            console.log("endm : ", endm);
            console.log("startY : ", startY);
            console.log("endY : ", endY);
            console.log("startYM : ", startYM);
            console.log("endYM : ", endYM);
            
    for (var i=startYM; i <= endYM; i++) {
        console.log("for startYM ::: " + i);
        if (i.toString().substr(4, 2) == "13") {
            i += 88;
            console.log("i.toString().substr(0, 4) + 1 ::: " + i);
        }
        _addCol(grdList, colIdx, "A" + i.toString());            
        _addCol(grdList5, colIdx, "A" + i.toString());
        colIdx++;
    }
//    if (startDate.substr(0, 4) == endDate.substr(0, 4)) {       
//        for(var i=startm;i<=endm;i++){
//            _addCol(grdList, colIdx, "A" + startDate.substr(0, 4) + (i<10?('0'+i):i));            
//            _addCol(grdList5, colIdx, "A" + startDate.substr(0, 4) + (i<10?('0'+i):i));            
//            colIdx++;            
//        }        
//    }else{
//        for(var i=startm;i<=12;i++){
//            console.log("1 startDate : "+startDate.substr(0, 4) + (i<10?('0'+i):i));
//            _addCol(grdList, colIdx, "A" +startDate.substr(0, 4) + (i<10?('0'+i):i));            
//            _addCol(grdList5, colIdx, "A" +startDate.substr(0, 4) + (i<10?('0'+i):i));            
//            colIdx++;            
//        }  
//        for(var i=1;i<=endm;i++){
//            console.log("2 endDate : "+endDate.substr(0, 4) + (i<10?('0'+i):i));
//            _addCol(grdList, colIdx, "A" +endDate.substr(0, 4) + (i<10?('0'+i):i));            
//            _addCol(grdList5, colIdx, "A" +endDate.substr(0, 4) + (i<10?('0'+i):i));            
//            colIdx++;            
//        }          
//    }
    console.log("합계 : ");
    _addCol(grdList, colIdx, "SSUM");            
    _addCol(grdList5, colIdx, "SSUM");            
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

/*
 * 탭 폴더에서 selection-change 이벤트 발생 시 호출.
 * Tab Item을 선택한 후에 발생하는 이벤트.
 */
function onTab1SelectionChange(e){    
    var tab1 = e.control;
    var oTabIdex = util.Tab.getSelectedId(app, "tab1");
    
    //문제상태별 탭 선택 시 채팅실적 및 글작성타입 radio 비활성화
    var rdb1 = app.lookup("rdb1");
    var rdbSel = app.lookup("rdbSel");
    rdb1.enabled = true;
        rdbSel.enabled = true;

    doList(oTabIdex); // 조회
}
