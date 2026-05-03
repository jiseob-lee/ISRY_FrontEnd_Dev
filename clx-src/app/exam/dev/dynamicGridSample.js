/************************************************
 * dynamicGridSample.js
 * Created at 2022. 3. 22. 오후 12:49:14.
 *
 * @author You Minsang 
 ************************************************/

var util = createCommonUtil();
var moGridInit = null;

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad2(e){
    
    // 그리드 초기값 저장
    moGridInit = app.lookup("grdList").getInitConfig();
}

/*
 * "동적컬럼추가" 버튼(btn1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn1Click(e) {
    var btn1 = e.control;
    
    var grdList = app.lookup("grdList");
    var dsList = app.lookup("dsList");
    
    var rowIdx = 2;
    
    dsList.getColumnNames().forEach(function(colNm) {
       
        // 기본컬럼일경우 추가 제외
        if (colNm != "DEFULT_COL") {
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
                        colIndex: rowIdx,
                        colSpan: 1,
                        rowSpan: 1
                    },
                    configurator: function(configurator) {
                        configurator.text = colNm;
                    }
                }],
                // 3. 추가 컬럼의 detail 정보
                // - configurator.columnName는 그리드에 바인딩될 데이터 셋의 컬럼명입니다.
                detail: [{
                    constraint: {
                        rowIndex: 0,
                        colIndex: rowIdx,
                        colSpan: 1,
                        rowSpan: 1
                    },
                    configurator: function(configurator) {
                        configurator.columnName = colNm;
                    }
                }]
            });
            
            rowIdx++;
        }
    });
    
}

/*
 * "동적컬럼삭제" 버튼(btn2)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtn2Click(e){
    var btn2 = e.control;
    
    // app.lookup("grdList").deleteColumn(cellIndex) 으로 컬럼을 삭제해도 되지만
    // 매번 초기화 목적이기 때문에 로드시에 저장해둔 그리드 초기값으로 그리드를 초기화합니다.
    app.lookup("grdList").init(moGridInit);
}

