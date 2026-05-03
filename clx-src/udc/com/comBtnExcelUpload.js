/************************************************
 * comBtnExcel.js
 * Created at 2022. 3. 25. 오후 4:05:43.
 *
 * @author You Minsang
 ************************************************/

//공통 유틸(Util) 클래스
var util = createCommonUtil();

/*
 * "엑셀업로드" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnExlUploadClick(/* cpr.events.CMouseEvent */ e){
    
    var event = new cpr.events.CMouseEvent("btn-click");
    var success = app.dispatchEvent(event);
    
    if(!success) return false;
    
    //엑셀업로드 팝업 호출전 사용자 함수가 존재하는 경우에 반환값에 따라... 진행처리함
    if(!ValueUtil.isNull(app.getAppProperty("befCheckFunc"))){
        var hostApp = app.getHostAppInstance();
        console.log("befCheckFunc", app.getAppProperty("befCheckFunc"));
        var vbHasProgress = hostApp.hasAppMethod(app.getAppProperty("befCheckFunc"));
        
        if(vbHasProgress){
            console.log("vbHasProgress1");
            var test = hostApp.callAppMethod(app.getAppProperty("befCheckFunc"));
            console.log("test", test);          
        } else {
            console.log("vbHasProgress2");
            e.preventDefault();
            return;
        }
    }
    
    /** @type cpr.controls.Grid */
    var targetGrid = app.getAppProperty("grid");
    if(targetGrid && targetGrid.dataSet.getRowStatedIndices(cpr.data.tabledata.RowState.INSERTED).length > 0){
        util.Msg.alert(app, "신규 추가행 행이 존재합니다. 엑셀업로드 전에 데이터 저장을 먼저 하시기 바랍니다.");
        return false;
    }
    
    var hostApp = app.getHostAppInstance();
    
    //팝업 호출 파라메터
    var initValue = {"targetGrid":app.getAppProperty("grid"),
                     "startRowIndex":app.getAppProperty("startRowIndex"),
                     "startCellIndex":app.getAppProperty("startCellIndex"),                 
                     "showHiddenColumns":app.getAppProperty("showHiddenColumns"),
                     "uploadType" : app.getAppProperty("uploadType"),
                     "useColMove" : app.getAppProperty("useColMove")
                    };
    
    // 엑셀 업로드 팝업 호출             
    util.Dialog.open(app, "app/com/etc/excelUploadDialog", "엑셀 업로드", 800, 550, function(e){
        var dialog = e.control;
        var returnValue = dialog.returnValue;
        if(returnValue != null){
            //팝업 반환값에 대한 콜백처리
            if(returnValue.complete === "Y"){
                var event = new cpr.events.CUIEvent("complete");
                app.dispatchEvent(event);
            }
        }
    }, initValue);
}
exports.onBtnExlUploadClick = onBtnExlUploadClick;