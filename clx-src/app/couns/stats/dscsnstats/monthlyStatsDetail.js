/************************************************
 * @파일명 : monthlyStatsDetail.js
 * @프로그램명 :  
 * @작성자 : Kang.Hwa.Young
 * @작성일자: 2022. 3. 18. 오후 7:03:17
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
 * 목록 데이터 조회 서브미션 호출
 * @param psStatus - 조회 상태(저장 후 조회인 경우에는 'save' 구분값 넘김)
 */
function doList(psStatus){

	//조회 서브미션 호출
//	util.Submit.send(app, "subList", function(pbSuccess){
//		if(pbSuccess) {
//			if(psStatus == "save"){
//				//갱신된 데이터가 조회되었습니다.
//				util.Msg.notify(app, "INF-M005");
//			}else{
//				//조회되었습니다.
//				util.Msg.notify(app, "INF-M001");
//			}
//		}
//	});
}

/**
 * 데이터 저장 서브미션 호출
 */
function doSave(){
	
	// 데이터 변경사항이 없을시 "변경된 데이터가 없습니다" 출력
	if (!util.Grid.isModified(app, "grdId", "MSG")) return false;
	
	// 그리드 내 컬럼 유효성 체크
	if (!util.validate(app, "grdId")) return false;
	
	// 저장 서브미션 호출
	util.Submit.send(app, "subSave", function(pbSuccess){
		if(pbSuccess){
			doList("save");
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

	// 화면 구성시 필요한 데이터 조회
//	util.Submit.send(app, "subOnload", function(pbSuccess){
//		if(pbSuccess){
//			
//		}
//	});
	
}

function onPropertyChange(/* cpr.events.CPropertyChangeEvent */ e){
    
    if(e.property == "title"){
        app.lookup('comFormTitle1').title = e.newValue;        
        var len = app.lookup("grd1").getColumnLayout().columnLayout.length;
        for(var i=1;i<len;i++){
            app.lookup("grd1").deleteColumn(i);
        } 
    }else if(e.property == 'yearMonth'){
        app.lookup("dmSearch").setValue("yearMonth", e.newValue);
    }else if(e.property == 'writeType'){
        app.lookup("dmSearch").setValue("writeType", e.newValue);
    }else if(e.property == 'memType'){
        app.lookup("dmSearch").setValue("memType", e.newValue);
    }else if(e.property == 'gender'){
        app.lookup("dmSearch").setValue("gender", e.newValue);
    }else if(e.property == 'end' && e.newValue){
        //조회 서브미션 호출
        util.Submit.send(app, "subList", function(pbSuccess){
            if(pbSuccess) {
                console.log(app.lookup("dsList").getRowDataRanged());
                var grdList = app.lookup("grd1");
                //조회되었습니다.
                //util.Msg.notify(app, "INF-M001");
                
                var vaColNms = app.lookup("dsList").getColumnNames();
                
                /* 데이터 sort */
                var vaSortColNm = vaColNms.sort(function(a, b){
                   if(a < b) return -1;
                   if(a > b) return 1;
                   return 0; 
                }); 
                /* 그리드 디자인 상태로 초기화 */                                
                var voGridInfo = grdList.getInitConfig();
                grdList.init(voGridInfo);
                
                var colIdx = 2;
                vaSortColNm.forEach(function(colNm){
                    if (colNm != "BBSCTT_TITLE" && colNm != "BBSCTT_TYPE_SE_CD") {
                        console.log("colNm : "+colNm+" : "+colIdx);
                        _addCol(grdList,colIdx, colNm );
                        colIdx ++;
                    } 
                });
                
            }
        });
    }    
    
}


function _addCol(grdList, colIdx, colNm){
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
                colIndex: colIdx,
                colSpan: 1,
                rowSpan: 1
            },
            configurator: function(configurator) {
                if (colNm == "SSUM") {
                    configurator.text = '합 계';
                } else {
                    configurator.text = Number(colNm.substr(1,2))+"일";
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
                    numberEditor_1.format = "s#,##0";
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
                    configurator.expr = 'getSum("'+colNm+'")';
                    configurator.control = (function(){
                        var numberEditor_1 = new cpr.controls.NumberEditor("nbe1");
                        numberEditor_1.spinButton = false;
                        numberEditor_1.format = "s#,##0";
                        return numberEditor_1;

//                        var output = new cpr.controls.Output(colNm);
//                        output.dataType = "number";
//                        output.format = "s#,##0";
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


