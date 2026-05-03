/************************************************
 * RightsGroupManage.js
 * Created at 2021. 10. 28. 오전 9:35:30.
 *
 * @author 210616
 ************************************************/

var util = createCommonUtil();


/*
 * 루트 컨테이너에서 init 이벤트 발생 시 호출.
 * 앱이 최초 구성될 때 발생하는 이벤트 입니다.
 */
function onBodyInit(/* cpr.events.CEvent */ e){
    
    // 버튼권한 처리
   util.Auth.setBtnUseAuth(app, "btnSave");
}

/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad( /* cpr.events.CEvent */ e) {
    
    util.Submit.send(app, "subAuthGrp", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            //app.lookup("cmbUserWork").selectItem(0);
            util.Control.redraw(app, ["btn1", "btn2", "btn3", "btn4"]);
            //alert("1");
        }
    });
}

/*
 * "신규" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsAuthGrp");
    
    var rowCount = ds.getRowCount();
    
    var grd1 = app.lookup("grdList");
    
    var rowIndex = grd1.getSelectedRowIndex();
    
    util.Submit.send(app, "subMaxAuthrtId", function(pbSuccess) {
        if (pbSuccess) {
            
            var dmMaxAuthrtId = app.lookup("dmMaxAuthrtId");
            var maxAuthrtId = dmMaxAuthrtId.getValue("MAX_AUTHRT_ID");
            
            var newRowData = {
                "AUTHRT_ID": maxAuthrtId,
                "DEL_YN": "N"
            };
            
            if (rowCount == 0) {
                ds.addRowData(newRowData);
            } else {
                
                //var i = rowIndex + 1 == rowCount ? rowIndex : rowIndex + 1;
                
                //for (; i < rowCount; i++) {
                //if (ds.getRow(i).getValue("menuLvl") <= menuLvl) {
                //break;
                //}
                //}
                
                //alert("i : " + i);
                
                //dsOrganization.insertRowData(i, i < rowCount ? false : true, newRowData);
                ds.insertRowData(rowIndex, true, newRowData);
            }
            
            setListOrder();
        }
    });
}

function setListOrder() {
    var ds = app.lookup("dsAuthGrp");
    var rowCount = ds.getRowCount();
    for (var i = 0; i < rowCount; i++) {
        ds.setValue(i, "SRTNG_SQNCE", i + 1);
        //console.log("RowData " + i, dsOrganization.getRow(i).getRowData());
    }
    ds.commit();
}

/*
 * "위로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick2( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsAuthGrp");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = row.getRowData();
    //var newRowData = {
    //"AUTHRT_ID": row.getValue("AUTHRT_ID"),
    //"AUTHRT_NM": row.getValue("AUTHRT_NM"),
    //"INST_TYPE_SE_CD": row.getValue("INST_TYPE_SE_CD"),
    //"INST_NO": row.getValue("INST_NO"),
    //"DEL_YN": row.getValue("DEL_YN"),
    //"RM_CN": row.getValue("RM_CN"),
    //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
    
    // 3번째 행 앞에 데이터가 포함한 신규 Row를 추가합니다.
    ds.insertRowData(rowIndex - 1, false, newRowData);
    ds.deleteRow(rowIndex + 1);
    ds.commit();
    
    grd1.selectRows([rowIndex - 1]);
    
    setListOrder();
}

/*
 * "아래로" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick3( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    var ds = app.lookup("dsAuthGrp");
    var grd1 = app.lookup("grdList");
    var rowIndex = grd1.getSelectedRowIndex();
    var row = ds.getRow(rowIndex);
    
    //console.log(row.getRowData());
    var newRowData = row.getRowData();
    //var newRowData = {
    //"AUTHRT_ID": row.getValue("AUTHRT_ID"),
    //"AUTHRT_NM": row.getValue("AUTHRT_NM"),
    //"INST_TYPE_SE_CD": row.getValue("INST_TYPE_SE_CD"),
    //"INST_NO": row.getValue("INST_NO"),
    //"DEL_YN": row.getValue("DEL_YN"),
    //"RM_CN": row.getValue("RM_CN"),
    //"SRTNG_SQNCE": row.getValue("SRTNG_SQNCE")
    //};
    
    ds.insertRowData(rowIndex + 1, true, newRowData);
    ds.deleteRow(rowIndex);
    ds.commit();
    
    grd1.selectRows([rowIndex + 1]);
    
    setListOrder();
}

/*
 * "저장" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick4( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    util.Submit.send(app, "subSaveAuthGrp", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subAuthGrp", function() {});
			 });
        }
    });
}

/*
 * "저장" 버튼(btnSave)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onBtnSaveClick( /* cpr.events.CMouseEvent */ e) {
    /** 
     * @type cpr.controls.Button
     */
    var btnSave = e.control;
    
    var dsAuthGrp = app.lookup("dsAuthGrp");
    
    var cnt = dsAuthGrp.getConditionalRowCount("AUTHRT_NM == null or AUTHRT_NM == ''");
    
    if (cnt > 0) {
        util.Msg.alert(app, "권한명을 입력해주시기 바랍니다.");
        return;
    }
    
    for (var i=0; i < dsAuthGrp.getRowCount(); i++) {
        dsAuthGrp.setValue(i, "ROW_STATE", dsAuthGrp.getRowStateString(i));
    }
    
    util.Submit.send(app, "subSaveAuthGrp", function(pbSuccess) {
        if (pbSuccess) {
            util.Msg.alert(app, "저장되었습니다.", null, function(){
				 
				util.Msg.notify(app, "INF-M005");
				//util.Control.redraw(app, ["tre1"]);
				util.Submit.send(app, "subAuthGrp", function() {});
			 });
        }
    });
}

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSipb1Search(e){
    var sipb1 = e.control;
    
}

/*
 * 서치 인풋에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onSipb1Click(e){
	var sipb1 = e.control;
	
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationName", "기관명 선택", 435, 560, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        //console.log("dialog.returnValue", dialog.returnValue);
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            
            var arrStr = returnValue.split("|");
            
            var instNo = arrStr[0];
            var instNm = arrStr[1];
            var instTypeSeCd = arrStr[2];
            
            var dsAuthGrp = app.lookup("dsAuthGrp");
            var rowIndex = app.lookup("grdList").getSelectedRowIndex();
            dsAuthGrp.setValue(rowIndex, "INST_NO", instNo);
            dsAuthGrp.setValue(rowIndex, "INST_NM", instNm);
            dsAuthGrp.setValue(rowIndex, "INST_TYPE_SE_CD", instTypeSeCd);
        }

    }, {"orgCode" : ""});
    
}

/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 버튼 클릭시 이벤트
 */
function onComBtnSearchSearch(e){
    var comBtnSearch = e.control;
    util.Submit.send(app, "subAuthGrp2", function(pbSuccess) {
        if (pbSuccess) {
            
            util.Msg.notify(app, "INF-M001");
            
            //app.lookup("cmbUserWork").selectItem(0);
            util.Control.redraw(app, ["btn1", "btn2", "btn3", "btn4"]);
            //alert("1");
        }
    });
    
}
