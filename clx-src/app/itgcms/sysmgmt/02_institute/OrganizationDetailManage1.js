/************************************************
 * MemberGroupDetailManage.js
 * Created at 2021. 11. 26. 오전 10:43:28.
 *
 * @author Lee.Ji.Seob
 ************************************************/

var util = createCommonUtil();

/*
 * 서치 인풋에서 search 이벤트 발생 시 호출.
 * Searchinput의 enter키 또는 검색버튼을 클릭하여 인풋의 값이 Search될때 발생하는 이벤트
 */
function onSearchInputSearch(/* cpr.events.CUIEvent */ e){
    /** 
     * @type cpr.controls.SearchInput
     */
    var searchInput = e.control;
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        //var voRtrnVal = e.returnValue;
        //alert(voRtrnVal);
        //alert(dialog.returnValue);
        
        /** @type cpr.data.DataMap */
        var returnValue = dialog.returnValue;
        
        if (returnValue != null) {
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = returnValue.getValue("ROAD_ADDR");
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = returnValue.getValue("DETAIL_ADDR");
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = returnValue.getValue("ZIP_NO");
            
            var tmp3 = returnValue.getValue("SI_NM");
            var tmp4 = returnValue.getValue("SGG_NM");
            
            var cmb4 = app.lookup("cmb4");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmp3 + " - " + tmp4).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
        }
    });
    
    
    /*
    var voRootIns = app.getRootAppInstance();
    voRootIns.openDialog("app/itgcms/sysmgmt/05_user/JusoModal", {
        height : 485,
        width : 690
    }, function(dialog) {
        dialog.addEventListener("close", function(e){
            //TODO 닫기 클릭 시 발생할 스크립트를 작성하십시오.
            var voRtrnVal = e.returnValue;
            //alert(voRtrnVal);
            //alert(dialog.returnValue);
            
            var tmpArr = dialog.returnValue.split("|");
            
            var searchinputAddr = app.lookup("searchinputAddr");
            searchinputAddr.value = tmpArr[0];
            var ipbAddrDetail = app.lookup("ipbAddrDetail");
            ipbAddrDetail.value = tmpArr[1];
            var ipbZipno = app.lookup("ipbZipno");
            ipbZipno.value = tmpArr[2];
            
            var cmb4 = app.lookup("cmb4");
            var cmb4Items = cmb4.getItems();
            //console.log(cmb4Items);
            //console.log(cmb4Items[0].label);
            for (var i=0; i < cmb4Items.length; i++) {
                if ((tmpArr[3] + " - " + tmpArr[4]).trim() == cmb4Items[i].label.trim()) {
                    cmb4.value = cmb4Items[i].value;
                    break;
                }
            }
            
        });
    });
    */
    
}


/*
 * 루트 컨테이너에서 load 이벤트 발생 시 호출.
 * 앱이 최초 구성된후 최초 랜더링 직후에 발생하는 이벤트 입니다.
 */
function onBodyLoad(/* cpr.events.CEvent */ e){
    
    var initValue =  app.getHostProperty("initValue");
    var dmOrgCode = app.lookup("dmOrgCode");
    dmOrgCode.setValue("orgCode", initValue.orgCode);

    util.Submit.send(app, "subOrganizationDetail", function(){
        
        var dmOrgDetail = app.lookup("dmOrgDetail");
        //console.log(dmOrgDetail.getDatas());
        //alert(dmOrgDetail.getValue("ORG_NAME"));
        
        app.lookup("grpData").redraw();
        
        var comboBox_1 = app.lookup("cmb4");
        
        var dsAddrArea = app.lookup("dsAddrArea");
        var arr = dsAddrArea.getRowDataRanged();
        //console.log(arr);
        for (var i=0; i < arr.length; i++) {
            //console.log(arr[i]["CTPV_SGG_CD"]);
            comboBox_1.addItem(new cpr.controls.Item(
                arr[i]["CTPV_NM"] + " - " + arr[i]["SGG_NM"], arr[i]["CTPV_SGG_CD"]
            ));
        }
    });

}


/*
 * "저장" 버튼에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onButtonClick(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Button
     */
    var button = e.control;
    
    util.Submit.send(app, "subSaveOrganizationDetail", function(){
        //app.lookup("cmbUserWork").selectItem(0);
        //util.Control.redraw(app, ["grp1"]);
        util.Msg.alert(app, "저장되었습니다.", null, function(){
             app.close();
         });
        
    });    
}


/*
 * "매핑하기" 아웃풋(opt1)에서 click 이벤트 발생 시 호출.
 * 사용자가 컨트롤을 클릭할 때 발생하는 이벤트.
 */
function onOpt1Click(/* cpr.events.CMouseEvent */ e){
    /** 
     * @type cpr.controls.Output
     */
    var opt1 = e.control;
    
    //var orgCode = ""; //dsOrganization.getRow(grdList.getSelectedRowIndex()).getValue("ORG_CODE");
    var dmOrgDetail = app.lookup("dmOrgDetail");
    var orgCode = dmOrgDetail.getValue("ORG_CODE");
    var orgName = dmOrgDetail.getValue("ORG_NAME");
    
    util.Dialog.open(app, "app/itgcms/sysmgmt/02_institute/OrganizationUnitSystem", "기관 단위 시스템 관리", 435, 600, function(e) {
        
        //app.setHostProperty("returnValue", "");
        //app.close();
        
        var dialog = e.control;
        
        util.Submit.send(app, "subOrganizationDetail", function(){
            app.lookup("grpData").redraw();
        });
        
    }, {"orgCode" : orgCode, "orgName" : orgName});
    
}
