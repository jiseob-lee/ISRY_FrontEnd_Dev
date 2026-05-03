/************************************************
 * @파일명 : csems_sc_cli_22.js
 * @프로그램명 :  
 * @작성자 : Bae.Hong.Seob
 * @작성일자: 2022. 2. 25. 오후 4:26:40
 * @수정로그 : 
 * [일자, 수정자] 내용 
 ************************************************/

//=================================================================================
// [Object Setting]
//================================================================================= 
var util = createCommonUtil();

var msCrudType = "READ"; // step에 따른 탭 상태

//=================================================================================
// [Function]
//=================================================================================     


/*
 * 사용자 정의 컨트롤에서 search 이벤트 발생 시 호출.
 * 조회 이벤트
 */
function onIpbZipSearch(e){
    var ipbZip = e.control;
    //주소찾기
    util.Dialog.open(app, "app/itgcms/sysmgmt/05_user/JusoModal", "도로명 주소 검색", 675, 470, function(pcEmb) {
        var dialog = pcEmb.control;
        
        if (dialog.returnValue != null) {
            
            /** @type cpr.data.DataMap */
            var returnValue = dialog.returnValue;
            
            app.lookup("dmDefInfo").setValue("ZIP"     , returnValue.getValue("ZIP_NO")); //우편번호
            app.lookup("dmDefInfo").setValue("PST_ADDR", returnValue.getValue("ROAD_ADDR")); //우편주소
            app.lookup("dmDefInfo").setValue("DADDR"   , returnValue.getValue("DETAIL_ADDR")); //상세주소
            util.Control.redraw(app, "grp3");
            
        }
    });
    
}

/*
 * 데이트 인풋에서 value-change 이벤트 발생 시 호출.
 * Dateinput의 value를 변경하여 변경된 값이 저장된 후에 발생하는 이벤트.
 */
function onCalBrthYmdValueChange(e){
//    var calBrthYmd = e.control;
    //연령계산
    var date = new Date();
    var val1 = date.getFullYear();
    var val2 = app.lookup("calBrthYmd").value.substr(0,4);
    var age  = Number(val1)-Number(val2);
    
    if(val2.length == 0) age = 0;
    app.lookup("ipb16").value = "(만 "+age+"세)";
    
    if(age < 19){
        util.Control.setReadOnly(app, false, ["grp7"]);
    } else {
        util.Control.setReadOnly(app, true, ["grp7"]);
    }
    
}
